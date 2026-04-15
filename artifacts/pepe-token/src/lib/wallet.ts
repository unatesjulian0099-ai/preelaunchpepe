import { ethers } from "ethers";

export type WalletType = "metamask" | "trust" | "walletconnect" | "phantom" | "tronlink";

export interface WalletState {
  connected: boolean;
  address: string | null;
  type: WalletType | null;
  chainId?: number | null;
}

export const TREASURY = {
  ETH: "0x02747171e88EB36BbAa29Cc2908Aa8df701a077F",
  USDT_ERC20: "0x0B1feC3CfAA002f78Db11104BE6e26063373d8bB",
  SOL: "Cnn6UtaSpk4ogKX7CzNYyZPsPMAeLJ9AMq5YRyrU8d9n",
};

export const USDT_CONTRACT_ADDRESS = "0xdAC17F958D2ee523a2206206994597C13D831ec7";

export const USDT_ABI = [
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

// ─── Provider helpers ─────────────────────────────────────────────────────────

/**
 * Returns the best EVM provider for the requested wallet.
 * Handles the multi-provider array that browsers expose when several wallets
 * are installed simultaneously (MetaMask + Trust Wallet, etc).
 */
function getEvmProvider(prefer: "metamask" | "trust" | "any" = "any"): any {
  if (typeof window === "undefined") return null;

  const win = window as any;

  // Trust Wallet injects window.trustwallet in its extension/browser
  if (prefer === "trust") {
    if (win.trustwallet) return win.trustwallet;
    if (win.ethereum?.isTrust || win.ethereum?.isTrustWallet) return win.ethereum;
    // Multi-provider array (MetaMask + Trust both installed)
    const trustInArray = win.ethereum?.providers?.find(
      (p: any) => p.isTrust || p.isTrustWallet
    );
    if (trustInArray) return trustInArray;
  }

  if (prefer === "metamask") {
    // Prefer the provider that is explicitly MetaMask (not Trust masquerading)
    const mmInArray = win.ethereum?.providers?.find(
      (p: any) => p.isMetaMask && !p.isTrust && !p.isTrustWallet
    );
    if (mmInArray) return mmInArray;
    if (win.ethereum?.isMetaMask) return win.ethereum;
  }

  // Fallback: any ethereum provider
  return win.ethereum ?? null;
}

export function getPhantomProvider(): any {
  if (typeof window === "undefined") return null;
  const phantom = (window as any).phantom?.solana ?? (window as any).solana;
  if (phantom?.isPhantom) return phantom;
  return null;
}

// ─── Connect ─────────────────────────────────────────────────────────────────

export async function connectMetaMask(): Promise<WalletState> {
  const raw = getEvmProvider("metamask");
  if (!raw) {
    // Open MetaMask install page in a new tab and throw a user-friendly error
    window.open("https://metamask.io/download/", "_blank");
    throw new Error(
      "MetaMask not found. We've opened the install page — install the extension, refresh this page, and try again."
    );
  }
  const provider = new ethers.BrowserProvider(raw);
  const accounts: string[] = await provider.send("eth_requestAccounts", []);
  if (!accounts.length) throw new Error("No accounts returned. Please unlock MetaMask and try again.");
  const network = await provider.getNetwork();
  return {
    connected: true,
    address: accounts[0],
    type: "metamask",
    chainId: Number(network.chainId),
  };
}

export async function connectTrustWallet(): Promise<WalletState> {
  const raw = getEvmProvider("trust");
  if (!raw) {
    window.open("https://trustwallet.com/browser-extension", "_blank");
    throw new Error(
      "Trust Wallet not found. We've opened the install page — install the extension, refresh this page, and try again."
    );
  }
  const provider = new ethers.BrowserProvider(raw);
  const accounts: string[] = await provider.send("eth_requestAccounts", []);
  if (!accounts.length) throw new Error("No accounts returned. Please unlock Trust Wallet and try again.");
  const network = await provider.getNetwork();
  return {
    connected: true,
    address: accounts[0],
    type: "trust",
    chainId: Number(network.chainId),
  };
}

/**
 * WalletConnect: tries to use the active browser EVM provider.
 * Real WalletConnect v2 requires a project-id SDK; this gives a working
 * fallback for desktop users who have any EVM extension installed.
 */
export async function connectWalletConnect(): Promise<WalletState> {
  const raw = getEvmProvider("any");
  if (!raw) {
    throw new Error(
      "No EVM wallet detected. Please install MetaMask or Trust Wallet, or use their mobile app and scan with WalletConnect."
    );
  }
  const provider = new ethers.BrowserProvider(raw);
  const accounts: string[] = await provider.send("eth_requestAccounts", []);
  if (!accounts.length) throw new Error("No accounts returned. Please unlock your wallet and try again.");
  const network = await provider.getNetwork();
  return {
    connected: true,
    address: accounts[0],
    type: "walletconnect",
    chainId: Number(network.chainId),
  };
}

export async function connectPhantom(): Promise<WalletState> {
  const phantom = getPhantomProvider();
  if (!phantom) {
    window.open("https://phantom.app/", "_blank");
    throw new Error("Phantom not found. We've opened the install page — install it, refresh, and try again.");
  }
  const resp = await phantom.connect();
  return {
    connected: true,
    address: resp.publicKey.toString(),
    type: "phantom",
    chainId: null,
  };
}

export async function connectTronLink(): Promise<WalletState> {
  const win = window as any;
  const tronWeb = win.tronWeb ?? null;
  if (!tronWeb) {
    throw new Error("TronLink is not installed. Please install the TronLink extension.");
  }
  if (!tronWeb.defaultAddress?.base58) {
    await win.tronLink?.request({ method: "tron_requestAccounts" });
    await new Promise((r) => setTimeout(r, 1200));
  }
  const address = tronWeb.defaultAddress?.base58;
  if (!address) throw new Error("Could not get TronLink address. Please unlock your wallet and try again.");
  return { connected: true, address, type: "tronlink", chainId: null };
}

// ─── Send ─────────────────────────────────────────────────────────────────────

export async function sendETH(amountEth: string): Promise<string> {
  const raw = getEvmProvider("any");
  if (!raw) throw new Error("No EVM wallet connected. Please connect MetaMask or Trust Wallet first.");
  const provider = new ethers.BrowserProvider(raw);
  const signer = await provider.getSigner();
  const tx = await signer.sendTransaction({
    to: TREASURY.ETH,
    value: ethers.parseEther(amountEth),
  });
  return tx.hash;
}

export async function sendUSDT(amountUsdt: string): Promise<string> {
  const raw = getEvmProvider("any");
  if (!raw) throw new Error("No EVM wallet connected. Please connect MetaMask or Trust Wallet first.");
  const provider = new ethers.BrowserProvider(raw);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(USDT_CONTRACT_ADDRESS, USDT_ABI, signer);
  const tx = await contract.transfer(
    TREASURY.USDT_ERC20,
    ethers.parseUnits(amountUsdt, 6)
  );
  return tx.hash;
}

export function shortenAddress(addr: string): string {
  if (!addr) return "";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

// ─── Prices ───────────────────────────────────────────────────────────────────

export async function fetchCryptoPrices(): Promise<{ eth: number; sol: number; usdt: number }> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,solana,tether&vs_currencies=usd",
      { signal: AbortSignal.timeout(8000) }
    );
    const data = await res.json();
    return {
      eth: data.ethereum?.usd ?? 3200,
      sol: data.solana?.usd ?? 170,
      usdt: data.tether?.usd ?? 1,
    };
  } catch {
    return { eth: 3200, sol: 170, usdt: 1 };
  }
}

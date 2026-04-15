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

/** Request accounts directly on the raw provider — no ethers wrapper overhead */
async function requestAccounts(raw: any): Promise<string[]> {
  const accounts: string[] = await raw.request({ method: "eth_requestAccounts" });
  return accounts ?? [];
}

export async function connectMetaMask(): Promise<WalletState> {
  const raw = getEvmProvider("metamask");
  if (!raw) {
    window.open("https://metamask.io/download/", "_blank");
    throw new Error("MetaMask not found. Install the extension, refresh, and try again.");
  }
  const accounts = await requestAccounts(raw);
  if (!accounts.length) throw new Error("No accounts returned. Unlock MetaMask and try again.");
  return { connected: true, address: accounts[0], type: "metamask", chainId: null };
}

export async function connectTrustWallet(): Promise<WalletState> {
  const raw = getEvmProvider("trust");
  if (!raw) {
    window.open("https://trustwallet.com/browser-extension", "_blank");
    throw new Error("Trust Wallet not found. Install the extension, refresh, and try again.");
  }
  const accounts = await requestAccounts(raw);
  if (!accounts.length) throw new Error("No accounts returned. Unlock Trust Wallet and try again.");
  return { connected: true, address: accounts[0], type: "trust", chainId: null };
}

export async function connectWalletConnect(): Promise<WalletState> {
  const raw = getEvmProvider("any");
  if (!raw) {
    throw new Error("No EVM wallet detected. Install MetaMask or Trust Wallet first.");
  }
  const accounts = await requestAccounts(raw);
  if (!accounts.length) throw new Error("No accounts returned. Unlock your wallet and try again.");
  return { connected: true, address: accounts[0], type: "walletconnect", chainId: null };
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
  if (!raw) throw new Error("No EVM wallet connected. Please connect a wallet first.");

  // Use raw provider.request for ETH transfer — fastest path, no wrapper overhead
  const accounts: string[] = await raw.request({ method: "eth_accounts" });
  if (!accounts.length) throw new Error("Wallet locked. Please unlock it and try again.");

  const valueHex = "0x" + ethers.parseEther(amountEth).toString(16);
  const txHash: string = await raw.request({
    method: "eth_sendTransaction",
    params: [{ from: accounts[0], to: TREASURY.ETH, value: valueHex }],
  });
  return txHash;
}

export async function sendUSDT(amountUsdt: string): Promise<string> {
  const raw = getEvmProvider("any");
  if (!raw) throw new Error("No EVM wallet connected. Please connect a wallet first.");

  // Build ERC-20 transfer calldata manually — no ethers wrapper
  const accounts: string[] = await raw.request({ method: "eth_accounts" });
  if (!accounts.length) throw new Error("Wallet locked. Please unlock it and try again.");

  // transfer(address,uint256) selector = 0xa9059cbb
  const toAddress = TREASURY.USDT_ERC20.replace("0x", "").toLowerCase().padStart(64, "0");
  const amount = ethers.parseUnits(amountUsdt, 6).toString(16).padStart(64, "0");
  const data = "0xa9059cbb" + toAddress + amount;

  const txHash: string = await raw.request({
    method: "eth_sendTransaction",
    params: [{ from: accounts[0], to: USDT_CONTRACT_ADDRESS, data }],
  });
  return txHash;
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

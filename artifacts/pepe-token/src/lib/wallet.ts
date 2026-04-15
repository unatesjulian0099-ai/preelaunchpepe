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

// Multiple fallback RPC endpoints to avoid 403 / rate-limit errors
const SOL_RPC_ENDPOINTS = [
  "https://rpc.ankr.com/solana",
  "https://solana-mainnet.rpc.extrnode.com",
  "https://api.mainnet-beta.solana.com",
  "https://solana.public-rpc.com",
];

export function getEthereumProvider(): typeof window.ethereum | null {
  if (typeof window === "undefined") return null;
  return (window as any).ethereum ?? null;
}

export function getPhantomProvider(): any {
  if (typeof window === "undefined") return null;
  const phantom = (window as any).phantom?.solana ?? (window as any).solana;
  if (phantom?.isPhantom) return phantom;
  return null;
}

export function getTronLinkProvider(): any {
  if (typeof window === "undefined") return null;
  return (window as any).tronWeb ?? null;
}

export async function connectMetaMask(): Promise<WalletState> {
  const provider = getEthereumProvider();
  if (!provider) {
    throw new Error("MetaMask is not installed. Please install the extension from metamask.io");
  }
  const ethProvider = new ethers.BrowserProvider(provider);
  const accounts = await ethProvider.send("eth_requestAccounts", []);
  const network = await ethProvider.getNetwork();
  return {
    connected: true,
    address: accounts[0],
    type: "metamask",
    chainId: Number(network.chainId),
  };
}

export async function connectTrustWallet(): Promise<WalletState> {
  const provider = getEthereumProvider();
  if (!provider) {
    throw new Error("Trust Wallet is not installed. Please install the app or extension.");
  }
  const ethProvider = new ethers.BrowserProvider(provider);
  const accounts = await ethProvider.send("eth_requestAccounts", []);
  const network = await ethProvider.getNetwork();
  return {
    connected: true,
    address: accounts[0],
    type: "trust",
    chainId: Number(network.chainId),
  };
}

export async function connectPhantom(): Promise<WalletState> {
  const phantom = getPhantomProvider();
  if (!phantom) {
    throw new Error("Phantom is not installed. Please install the Phantom extension from phantom.app");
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
  const tronWeb = getTronLinkProvider();
  if (!tronWeb) {
    throw new Error("TronLink is not installed. Please install the TronLink extension.");
  }
  if (!tronWeb.defaultAddress?.base58) {
    await (window as any).tronLink?.request({ method: "tron_requestAccounts" });
    await new Promise((r) => setTimeout(r, 1000));
  }
  const address = tronWeb.defaultAddress?.base58;
  if (!address) {
    throw new Error("Could not get TronLink address. Please unlock your wallet and try again.");
  }
  return {
    connected: true,
    address,
    type: "tronlink",
    chainId: null,
  };
}

export async function sendETH(amountEth: string): Promise<string> {
  const provider = getEthereumProvider();
  if (!provider) throw new Error("No EVM wallet connected");
  const ethProvider = new ethers.BrowserProvider(provider);
  const signer = await ethProvider.getSigner();
  const tx = await signer.sendTransaction({
    to: TREASURY.ETH,
    value: ethers.parseEther(amountEth),
  });
  return tx.hash;
}

export async function sendUSDT(amountUsdt: string): Promise<string> {
  const provider = getEthereumProvider();
  if (!provider) throw new Error("No EVM wallet connected");
  const ethProvider = new ethers.BrowserProvider(provider);
  const signer = await ethProvider.getSigner();
  const contract = new ethers.Contract(USDT_CONTRACT_ADDRESS, USDT_ABI, signer);
  const tx = await contract.transfer(
    TREASURY.USDT_ERC20,
    ethers.parseUnits(amountUsdt, 6)
  );
  return tx.hash;
}

async function getSolanaConnection() {
  const { Connection } = await import("@solana/web3.js");
  for (const endpoint of SOL_RPC_ENDPOINTS) {
    try {
      const conn = new Connection(endpoint, {
        commitment: "confirmed",
        confirmTransactionInitialTimeout: 30000,
      });
      // Quick health check
      await conn.getLatestBlockhash("finalized");
      return conn;
    } catch {
      // Try next endpoint
    }
  }
  throw new Error("All Solana RPC endpoints failed. Please try again later.");
}

export async function sendSOL(amountSol: string): Promise<string> {
  const phantom = getPhantomProvider();
  if (!phantom) throw new Error("Phantom is not connected");

  const { PublicKey, Transaction, SystemProgram } = await import("@solana/web3.js");

  const connection = await getSolanaConnection();
  const lamports = Math.floor(parseFloat(amountSol) * 1e9);

  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: phantom.publicKey,
      toPubkey: new PublicKey(TREASURY.SOL),
      lamports,
    })
  );

  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("finalized");
  tx.recentBlockhash = blockhash;
  tx.lastValidBlockHeight = lastValidBlockHeight;
  tx.feePayer = phantom.publicKey;

  const signed = await phantom.signTransaction(tx);
  const signature = await connection.sendRawTransaction(signed.serialize(), {
    skipPreflight: false,
    preflightCommitment: "confirmed",
  });
  return signature;
}

export function shortenAddress(addr: string): string {
  if (!addr) return "";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

// Fetch real prices from CoinGecko (free, no API key)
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

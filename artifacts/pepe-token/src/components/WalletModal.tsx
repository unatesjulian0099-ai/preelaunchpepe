import { useState } from "react";
import {
  connectMetaMask,
  connectTrustWallet,
  connectPhantom,
  connectTronLink,
  WalletState,
} from "@/lib/wallet";

interface WalletModalProps {
  onClose: () => void;
  onConnected: (state: WalletState) => void;
}

const WALLETS = [
  {
    id: "metamask",
    name: "MetaMask",
    description: "Popular EVM wallet",
    color: "#E8831D",
    icon: "/metamask.png",
    connect: connectMetaMask,
  },
  {
    id: "phantom",
    name: "Phantom",
    description: "Solana & multi-chain",
    color: "#AB9FF2",
    icon: "/phantom.png",
    connect: connectPhantom,
  },
  {
    id: "trust",
    name: "Trust Wallet",
    description: "Mobile & multi-chain",
    color: "#3375BB",
    icon: "/trust.png",
    connect: connectTrustWallet,
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    description: "Connect any wallet via QR",
    color: "#3B99FC",
    icon: "/walletconnect.png",
    connect: async (): Promise<WalletState> => {
      window.open("https://walletconnect.com", "_blank");
      throw new Error("WalletConnect requiere integración adicional. Usa MetaMask o Trust Wallet.");
    },
  },
  {
    id: "tronlink",
    name: "TronLink",
    description: "TRON network wallet",
    color: "#FF060A",
    icon: "/tronlink.png",
    connect: connectTronLink,
  },
];

export default function WalletModal({ onClose, onConnected }: WalletModalProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async (wallet: typeof WALLETS[0]) => {
    setLoading(wallet.id);
    setError(null);
    try {
      const state = await wallet.connect();
      onConnected(state);
      onClose();
    } catch (e: any) {
      setError(e?.message ?? "Error al conectar");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative z-10 w-full max-w-md rounded-2xl border border-green-500/30 bg-[#0a1a0a] shadow-2xl"
        style={{ boxShadow: "0 0 60px rgba(34,197,94,0.2)" }}
      >
        <div className="flex items-center justify-between p-6 border-b border-green-500/20">
          <div>
            <h2 className="text-xl font-bold text-green-400">Conectar Wallet</h2>
            <p className="text-sm text-green-700 mt-0.5">Elige tu wallet para continuar</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-green-500/30 flex items-center justify-center text-green-500 hover:bg-green-500/10 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-4 space-y-2">
          {WALLETS.map((wallet) => (
            <button
              key={wallet.id}
              onClick={() => handleConnect(wallet)}
              disabled={loading !== null}
              className="wallet-btn w-full flex items-center gap-4 p-4 rounded-xl border border-green-500/20 hover:border-green-400/60 hover:bg-green-500/5 transition-all text-left group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ backgroundColor: wallet.color + "22", border: `1px solid ${wallet.color}44` }}
              >
                <WalletIcon id={wallet.id} color={wallet.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-green-300 group-hover:text-green-200 transition-colors">
                  {wallet.name}
                </div>
                <div className="text-xs text-green-700 mt-0.5">{wallet.description}</div>
              </div>
              {loading === wallet.id ? (
                <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5 text-green-600 group-hover:text-green-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-4 mb-4 p-3 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="p-4 border-t border-green-500/10">
          <p className="text-center text-xs text-green-800">
            Al conectar, aceptas los términos de uso del proyecto PEPE
          </p>
        </div>
      </div>
    </div>
  );
}

function WalletIcon({ id, color }: { id: string; color: string }) {
  if (id === "metamask") return (
    <svg viewBox="0 0 35 35" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32.9,1 19.5,10.5 21.9,4.4" fill="#E2761B" stroke="#E2761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="2.1,1 15.4,10.6 13.1,4.4" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="28,23.5 24.2,29.3 32.1,31.5 34.5,23.6" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="0.5,23.6 2.9,31.5 10.8,29.3 7,23.5" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="10.3,15.2 7.9,18.9 15.8,19.2 15.5,10.7" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="24.7,15.2 19.4,10.6 19.2,19.2 27.1,18.9" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="10.8,29.3 15.3,27 11.4,23.7" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
      <polygon points="19.7,27 24.2,29.3 23.6,23.7" fill="#E4761B" stroke="#E4761B" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  if (id === "phantom") return (
    <svg viewBox="0 0 128 128" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
      <rect width="128" height="128" rx="32" fill="#AB9FF2"/>
      <path d="M110.5,64.4C110.5,37.7,89.2,16,63,16C36.8,16,15.5,37.7,15.5,64.4C15.5,88.8,33.2,109,56.5,112.6V96.4c-8.4-1.8-15-9.3-15-18.4V62.1c0-9.5,7.3-17.2,16.5-17.2c0.7,0,1.4,0,2,0.1c1.2-9.5,9.2-16.8,18.9-16.8c10.5,0,19,8.7,19,19.4v0.4c7.3,2.9,12.5,10.1,12.5,18.6v14.8C110.5,78.7,110.5,71.6,110.5,64.4z" fill="white"/>
    </svg>
  );

  if (id === "trust") return (
    <svg viewBox="0 0 40 40" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="#3375BB"/>
      <path d="M20,6L8,11v10c0,7.4,5.1,14.3,12,16c6.9-1.7,12-8.6,12-16V11L20,6z" fill="white"/>
      <polyline points="15,20 18.5,23.5 25,17" fill="none" stroke="#3375BB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  if (id === "walletconnect") return (
    <svg viewBox="0 0 40 40" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="#3B99FC"/>
      <path d="M11.3,15.8c4.8-4.7,12.6-4.7,17.4,0l0.6,0.6c0.2,0.2,0.2,0.6,0,0.9l-2,2c-0.1,0.1-0.3,0.2-0.4,0.2s-0.3-0.1-0.4-0.2l-0.8-0.8c-3.3-3.3-8.6-3.3-11.9,0l-0.9,0.8C12.8,19.4,12.6,19.5,12.5,19.5s-0.3-0.1-0.4-0.2l-2-2c-0.2-0.2-0.2-0.6,0-0.9L11.3,15.8z M32,19.7l1.8,1.8c0.2,0.2,0.2,0.6,0,0.9l-8,8c-0.2,0.2-0.6,0.2-0.9,0L20,25.5l-4.9,4.9c-0.2,0.2-0.6,0.2-0.9,0l-8-8c-0.2-0.2-0.2-0.6,0-0.9l1.8-1.8c0.2-0.2,0.6-0.2,0.9,0l4.9,4.9l4.9-4.9c0.2-0.2,0.6-0.2,0.9,0l4.9,4.9l4.9-4.9C31.4,19.5,31.8,19.5,32,19.7z" fill="white"/>
    </svg>
  );

  if (id === "tronlink") return (
    <svg viewBox="0 0 40 40" width="28" height="28" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="10" fill="#FF060A"/>
      <path d="M28.5,13.5L9,8l6,20l5-6l8.5-8.5z" fill="white" fillOpacity="0.9"/>
      <path d="M20,22l-5,6l13-2L20,22z" fill="white" fillOpacity="0.6"/>
    </svg>
  );

  return <span style={{ color }}>{id[0].toUpperCase()}</span>;
}

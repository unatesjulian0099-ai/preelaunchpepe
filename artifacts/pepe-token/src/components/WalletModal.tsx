import { useState } from "react";
import {
  connectMetaMask,
  connectTrustWallet,
  connectPhantom,
  connectTronLink,
  WalletState,
} from "@/lib/wallet";

import metamaskLogo from "@assets/MetaMask_Fox.svg_1776283101972.png";
import trustLogo from "@assets/images_(4)_1776283101974.png";
import phantomLogo from "@assets/images_(3)_1776283101977.png";
import walletconnectLogo from "@assets/images_(1)_1776283101979.png";
import tronlinkLogo from "@assets/46257271_1776283101980.png";

interface WalletModalProps {
  onClose: () => void;
  onConnected: (state: WalletState) => void;
}

const WALLETS = [
  {
    id: "metamask",
    name: "MetaMask",
    description: "ETH & ERC-20 tokens",
    color: "#E8831D",
    logo: metamaskLogo,
    connect: connectMetaMask,
  },
  {
    id: "phantom",
    name: "Phantom",
    description: "Solana (SOL payments)",
    color: "#AB9FF2",
    logo: phantomLogo,
    connect: connectPhantom,
  },
  {
    id: "trust",
    name: "Trust Wallet",
    description: "ETH & ERC-20 tokens",
    color: "#3375BB",
    logo: trustLogo,
    connect: connectTrustWallet,
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    description: "Connect any wallet via QR",
    color: "#3B99FC",
    logo: walletconnectLogo,
    connect: async (): Promise<WalletState> => {
      throw new Error("WalletConnect v2 requires additional setup. Please use MetaMask or Trust Wallet for now.");
    },
  },
  {
    id: "tronlink",
    name: "TronLink",
    description: "TRON network wallet",
    color: "#FF060A",
    logo: tronlinkLogo,
    connect: connectTronLink,
  },
];

export default function WalletModal({ onClose, onConnected }: WalletModalProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async (wallet: (typeof WALLETS)[0]) => {
    setLoading(wallet.id);
    setError(null);
    try {
      const state = await wallet.connect();
      onConnected(state);
      onClose();
    } catch (e: any) {
      setError(e?.message ?? "Failed to connect wallet");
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
        className="relative z-10 w-full max-w-md rounded-2xl border border-green-500/30 bg-[#080f08]"
        style={{ boxShadow: "0 0 80px rgba(34,197,94,0.25), 0 0 30px rgba(34,197,94,0.1)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-green-500/20">
          <div>
            <h2 className="text-xl font-black text-green-400">Connect Wallet</h2>
            <p className="text-sm text-green-700 mt-0.5">Choose your wallet to buy LITTLE PEPE</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-green-500/30 flex items-center justify-center text-green-500 hover:bg-green-500/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Wallet list */}
        <div className="p-4 space-y-2">
          {WALLETS.map((wallet) => (
            <button
              key={wallet.id}
              onClick={() => handleConnect(wallet)}
              disabled={loading !== null}
              className="wallet-btn w-full flex items-center gap-4 p-4 rounded-xl border border-green-500/20 hover:border-green-400/60 hover:bg-green-500/5 transition-all text-left group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
                style={{ backgroundColor: wallet.color + "15", border: `1px solid ${wallet.color}33` }}
              >
                <img
                  src={wallet.logo}
                  alt={wallet.name}
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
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
                <svg className="w-5 h-5 text-green-700 group-hover:text-green-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </button>
          ))}
        </div>

        {error && (
          <div className="mx-4 mb-3 p-3 rounded-lg bg-red-900/20 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="p-4 border-t border-green-500/10">
          <p className="text-center text-xs text-green-800">
            By connecting, you agree to the Little Pepe terms of use
          </p>
        </div>
      </div>
    </div>
  );
}

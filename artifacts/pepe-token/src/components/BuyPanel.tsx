import { useState, useEffect } from "react";
import { WalletState, sendETH, sendUSDT, sendSOL, TREASURY, fetchCryptoPrices } from "@/lib/wallet";

interface BuyPanelProps {
  wallet: WalletState | null;
  onOpenWallet: () => void;
}

type Currency = "ETH" | "USDT" | "SOL";

// Little Pepe presale price in USD per token
const LPEPE_PRICE_USD = 0.000012;

const CURRENCY_INFO: Record<Currency, { label: string; network: string; color: string; treasury: string }> = {
  ETH: { label: "ETH", network: "Ethereum", color: "#627EEA", treasury: TREASURY.ETH },
  USDT: { label: "USDT", network: "ERC-20", color: "#26A17B", treasury: TREASURY.USDT_ERC20 },
  SOL: { label: "SOL", network: "Solana", color: "#9945FF", treasury: TREASURY.SOL },
};

const QUICK_AMOUNTS: Record<Currency, string[]> = {
  ETH: ["0.01", "0.05", "0.1", "0.5"],
  USDT: ["10", "50", "100", "500"],
  SOL: ["0.1", "0.5", "1", "5"],
};

export default function BuyPanel({ wallet, onOpenWallet }: BuyPanelProps) {
  const [currency, setCurrency] = useState<Currency>("ETH");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"idle" | "confirm" | "sending" | "done">("idle");
  const [prices, setPrices] = useState({ eth: 3200, sol: 170, usdt: 1 });
  const [pricesLoaded, setPricesLoaded] = useState(false);

  useEffect(() => {
    fetchCryptoPrices().then((p) => {
      setPrices(p);
      setPricesLoaded(true);
    });
    // Refresh every 60 seconds
    const interval = setInterval(() => {
      fetchCryptoPrices().then(setPrices);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const getUsdValue = (amt: string): number => {
    const n = parseFloat(amt) || 0;
    if (currency === "ETH") return n * prices.eth;
    if (currency === "SOL") return n * prices.sol;
    return n * prices.usdt;
  };

  const usdValue = getUsdValue(amount);
  const lpepeAmount = usdValue / LPEPE_PRICE_USD;

  const isWalletCompatible = () => {
    if (!wallet) return false;
    if (currency === "SOL" && wallet.type !== "phantom") return false;
    if ((currency === "ETH" || currency === "USDT") && (wallet.type === "phantom" || wallet.type === "tronlink")) return false;
    return true;
  };

  const handleBuy = () => {
    if (!wallet || !amount || parseFloat(amount) <= 0) return;
    setError(null);
    setStep("confirm");
  };

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    setStep("sending");
    try {
      let hash = "";
      if (currency === "ETH") hash = await sendETH(amount);
      else if (currency === "USDT") hash = await sendUSDT(amount);
      else if (currency === "SOL") hash = await sendSOL(amount);
      setTxHash(hash);
      setStep("done");
      setAmount("");
    } catch (e: any) {
      const msg = e?.message ?? "Transaction failed. Please try again.";
      setError(msg);
      setStep("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setStep("idle");
    setError(null);
  };

  const explorerLink = (hash: string) => {
    if (currency === "ETH" || currency === "USDT") return `https://etherscan.io/tx/${hash}`;
    if (currency === "SOL") return `https://solscan.io/tx/${hash}`;
    return "#";
  };

  const handleCurrencyChange = (c: Currency) => {
    setCurrency(c);
    setAmount("");
    setError(null);
    setStep("idle");
    setTxHash(null);
  };

  return (
    <div className="buy-panel rounded-2xl p-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-bold text-green-400 tracking-widest uppercase">Live Presale</span>
        </div>
        <div className="text-xs text-green-700">
          {pricesLoaded ? (
            <span className="text-green-600">
              ETH <span className="text-green-400">${prices.eth.toLocaleString()}</span>
              {" · "}SOL <span className="text-green-400">${prices.sol.toFixed(2)}</span>
            </span>
          ) : (
            <span className="animate-pulse">Loading prices...</span>
          )}
        </div>
      </div>

      <div className="mb-5">
        <h3 className="text-2xl font-black text-white mb-1">
          Buy <span className="shimmer-text">LITTLE PEPE</span>
        </h3>
        <div className="flex items-center gap-2">
          <p className="text-green-600 text-sm">
            1 LPEPE = <span className="text-green-400 font-bold">${LPEPE_PRICE_USD.toFixed(8)}</span>
          </p>
          <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 font-bold">
            PRESALE PRICE
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-green-600 mb-1.5">
          <span>Presale Progress</span>
          <span className="text-green-400 font-bold">68% Sold</span>
        </div>
        <div className="h-3 bg-green-950 rounded-full overflow-hidden">
          <div className="progress-bar-fill h-full" style={{ width: "68%" }} />
        </div>
        <div className="flex justify-between text-xs text-green-700 mt-1">
          <span>$0</span>
          <span>Goal: $5,000,000</span>
        </div>
      </div>

      {/* Currency tabs */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {(["ETH", "USDT", "SOL"] as Currency[]).map((c) => {
          const info = CURRENCY_INFO[c];
          const price = c === "ETH" ? prices.eth : c === "SOL" ? prices.sol : 1;
          return (
            <button
              key={c}
              onClick={() => handleCurrencyChange(c)}
              className={`p-3 rounded-xl border-2 transition-all text-center ${
                currency === c
                  ? "border-green-400 bg-green-400/10"
                  : "border-green-800/40 hover:border-green-600/50"
              }`}
            >
              <div
                className="w-7 h-7 rounded-full mx-auto mb-1 flex items-center justify-center text-[10px] font-black"
                style={{ backgroundColor: info.color + "25", border: `1px solid ${info.color}55`, color: info.color }}
              >
                {c[0]}
              </div>
              <div className={`text-xs font-black ${currency === c ? "text-white" : "text-green-600"}`}>{info.label}</div>
              <div className="text-[10px] text-green-800">${price >= 1000 ? (price / 1000).toFixed(1) + "k" : price.toFixed(c === "USDT" ? 2 : 0)}</div>
            </button>
          );
        })}
      </div>

      {/* Quick amount buttons */}
      <div className="flex gap-2 mb-3">
        {QUICK_AMOUNTS[currency].map((q) => (
          <button
            key={q}
            onClick={() => setAmount(q)}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              amount === q
                ? "border-green-400 bg-green-400/15 text-green-300"
                : "border-green-800/40 text-green-700 hover:border-green-600 hover:text-green-500"
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Amount input */}
      <div className="mb-4">
        <label className="text-xs text-green-600 mb-1.5 block">You Pay</label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            min="0"
            step="any"
            className="w-full bg-green-950/50 border border-green-700/40 rounded-xl px-4 py-3.5 pr-20 text-white placeholder-green-900 focus:outline-none focus:border-green-400 text-xl font-black transition-colors"
          />
          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-xs font-black"
            style={{ backgroundColor: CURRENCY_INFO[currency].color + "25", color: CURRENCY_INFO[currency].color }}
          >
            {currency}
          </div>
        </div>
      </div>

      {/* You receive */}
      <div className="mb-4 p-4 rounded-xl bg-green-950/40 border border-green-800/30">
        <div className="flex justify-between items-center mb-1">
          <span className="text-green-700 text-sm">USD Value</span>
          <span className="text-green-400 font-bold text-sm">${usdValue > 0 ? usdValue.toFixed(2) : "0.00"}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-green-600 text-sm font-bold">You Receive</span>
          <span className="text-yellow-400 font-black text-lg">
            {lpepeAmount > 0 ? lpepeAmount.toLocaleString(undefined, { maximumFractionDigits: 0 }) : "0"} LPEPE
          </span>
        </div>
        {lpepeAmount > 0 && (
          <div className="mt-2 pt-2 border-t border-green-900/40 text-xs text-green-700 flex justify-between">
            <span>Rate: 1 {currency} = {(getUsdValue("1") / LPEPE_PRICE_USD).toLocaleString(undefined, { maximumFractionDigits: 0 })} LPEPE</span>
          </div>
        )}
      </div>

      {/* Wallet warning */}
      {wallet && !isWalletCompatible() && (
        <div className="mb-3 p-3 rounded-xl bg-yellow-900/20 border border-yellow-500/30 text-yellow-400 text-xs">
          Your {wallet.type} wallet doesn't support {currency}.{" "}
          {currency === "SOL" ? "Connect Phantom for SOL." : "Connect MetaMask or Trust Wallet for ETH/USDT."}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-3 p-3 rounded-xl bg-red-900/20 border border-red-500/30 text-red-400 text-sm leading-relaxed">
          {error}
        </div>
      )}

      {/* Confirm step */}
      {step === "confirm" && (
        <div className="mb-4 p-4 rounded-xl bg-green-900/20 border border-green-500/40 space-y-2">
          <p className="text-green-300 font-black text-sm">Confirm Purchase</p>
          <div className="flex justify-between text-sm">
            <span className="text-green-700">You pay:</span>
            <span className="text-white font-bold">{amount} {currency}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-green-700">You receive:</span>
            <span className="text-yellow-400 font-bold">{lpepeAmount.toLocaleString(undefined, { maximumFractionDigits: 0 })} LPEPE</span>
          </div>
          <div className="text-xs text-green-700 pt-1 break-all">
            <span className="text-green-600">To: </span>
            <span className="font-mono">{CURRENCY_INFO[currency].treasury.slice(0, 20)}...{CURRENCY_INFO[currency].treasury.slice(-8)}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button onClick={handleCancel} className="py-2.5 rounded-xl border border-green-800 text-green-600 hover:bg-green-900/30 text-sm transition-all font-bold">
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="py-2.5 rounded-xl font-black text-sm text-black transition-all hover:brightness-110"
              style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
            >
              Confirm &amp; Pay
            </button>
          </div>
        </div>
      )}

      {/* Sending step */}
      {step === "sending" && (
        <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-green-900/20 border border-green-500/40">
          <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <div>
            <p className="text-green-300 font-bold text-sm">Processing on blockchain...</p>
            <p className="text-green-700 text-xs">Please approve the transaction in your wallet</p>
          </div>
        </div>
      )}

      {/* Done */}
      {step === "done" && txHash && (
        <div className="mb-4 p-4 rounded-xl bg-green-900/20 border border-green-500/40">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500 flex items-center justify-center">
              <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-green-400 font-black text-sm">Transaction Successful!</span>
          </div>
          <p className="text-green-700 text-xs font-mono break-all">{txHash.slice(0, 24)}...{txHash.slice(-12)}</p>
          <a
            href={explorerLink(txHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs text-green-500 hover:text-green-300 underline"
          >
            View on Explorer →
          </a>
        </div>
      )}

      {/* CTA */}
      {(step === "idle" || step === "done") && (
        wallet && isWalletCompatible() ? (
          <button
            onClick={handleBuy}
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full py-4 rounded-xl font-black text-lg text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
          >
            {step === "done" ? "Buy More LPEPE" : "BUY LITTLE PEPE →"}
          </button>
        ) : (
          <button
            onClick={onOpenWallet}
            className="w-full py-4 rounded-xl font-black text-lg text-black transition-all hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
          >
            CONNECT WALLET TO BUY →
          </button>
        )
      )}

      {/* Footnote */}
      <div className="mt-4 p-3 rounded-xl bg-green-950/30 border border-green-900/40 text-center">
        <p className="text-xs text-green-800">
          Funds go directly to the project treasury for development, design, and token distribution.
        </p>
      </div>
    </div>
  );
}

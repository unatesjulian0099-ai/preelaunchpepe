import { useState } from "react";
import { WalletState, sendETH, sendUSDT, sendSOL, TREASURY } from "@/lib/wallet";

interface BuyPanelProps {
  wallet: WalletState | null;
  onOpenWallet: () => void;
}

type Currency = "ETH" | "USDT" | "SOL";

const PEPE_PRICE_USD = 0.000012;
const TOKEN_NAME = "PEPE";

const CURRENCY_INFO: Record<Currency, { label: string; network: string; color: string; treasury: string }> = {
  ETH: {
    label: "ETH",
    network: "Ethereum",
    color: "#627EEA",
    treasury: TREASURY.ETH,
  },
  USDT: {
    label: "USDT",
    network: "ERC-20",
    color: "#26A17B",
    treasury: TREASURY.USDT_ERC20,
  },
  SOL: {
    label: "SOL",
    network: "Solana",
    color: "#9945FF",
    treasury: TREASURY.SOL,
  },
};

const ETH_PRICE_USD = 3200;
const SOL_PRICE_USD = 170;
const USDT_PRICE_USD = 1;

function getUSDValue(amount: string, currency: Currency): number {
  const n = parseFloat(amount) || 0;
  if (currency === "ETH") return n * ETH_PRICE_USD;
  if (currency === "SOL") return n * SOL_PRICE_USD;
  return n * USDT_PRICE_USD;
}

function getPepeAmount(usdValue: number): number {
  return usdValue / PEPE_PRICE_USD;
}

export default function BuyPanel({ wallet, onOpenWallet }: BuyPanelProps) {
  const [currency, setCurrency] = useState<Currency>("ETH");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"idle" | "confirm" | "sending" | "done">("idle");

  const usdValue = getUSDValue(amount, currency);
  const pepeAmount = getPepeAmount(usdValue);

  const isWalletCompatible = () => {
    if (!wallet) return false;
    if (currency === "SOL" && wallet.type !== "phantom") return false;
    if ((currency === "ETH" || currency === "USDT") && wallet.type === "phantom") return false;
    if ((currency === "ETH" || currency === "USDT") && wallet.type === "tronlink") return false;
    return true;
  };

  const handleBuy = async () => {
    if (!wallet || !amount || parseFloat(amount) <= 0) return;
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
      setError(e?.message ?? "Error al procesar la transacción");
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

  return (
    <div className="buy-panel rounded-2xl p-6 w-full max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        <span className="text-xs font-bold text-green-400 tracking-widest uppercase">Compra en Vivo</span>
      </div>

      <h3 className="text-2xl font-black text-white mb-1">
        Compra <span className="shimmer-text">${TOKEN_NAME}</span>
      </h3>
      <p className="text-green-700 text-sm mb-5">
        1 {TOKEN_NAME} = ${PEPE_PRICE_USD.toFixed(8)} USD
      </p>

      {/* Progress bar */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-green-600 mb-1">
          <span>Preventa Progress</span>
          <span className="text-green-400 font-bold">68%</span>
        </div>
        <div className="h-3 bg-green-950 rounded-full overflow-hidden">
          <div className="progress-bar-fill h-full" style={{ width: "68%" }} />
        </div>
        <div className="flex justify-between text-xs text-green-700 mt-1">
          <span>$0</span>
          <span>Meta: $5,000,000</span>
        </div>
      </div>

      {/* Currency selector */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {(["ETH", "USDT", "SOL"] as Currency[]).map((c) => {
          const info = CURRENCY_INFO[c];
          return (
            <button
              key={c}
              onClick={() => { setCurrency(c); setError(null); setStep("idle"); }}
              className={`p-3 rounded-xl border-2 transition-all text-center ${
                currency === c
                  ? "border-green-400 bg-green-400/10 text-white"
                  : "border-green-800/40 text-green-600 hover:border-green-600/60 hover:text-green-400"
              }`}
            >
              <div
                className="w-7 h-7 rounded-full mx-auto mb-1 flex items-center justify-center text-xs font-black"
                style={{ backgroundColor: info.color + "30", border: `1px solid ${info.color}66`, color: info.color }}
              >
                {c[0]}
              </div>
              <div className="text-xs font-bold">{info.label}</div>
              <div className="text-[10px] text-green-700">{info.network}</div>
            </button>
          );
        })}
      </div>

      {/* Amount input */}
      <div className="mb-4">
        <label className="text-xs text-green-600 mb-1.5 block">Cantidad a pagar</label>
        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            min="0"
            step="any"
            className="w-full bg-green-950/50 border border-green-700/40 rounded-xl px-4 py-3 pr-20 text-white placeholder-green-800 focus:outline-none focus:border-green-400 text-lg font-bold transition-colors"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-green-400 font-bold text-sm">
            {currency}
          </div>
        </div>
        {amount && parseFloat(amount) > 0 && (
          <div className="mt-2 p-3 rounded-xl bg-green-950/40 border border-green-800/30">
            <div className="flex justify-between text-sm">
              <span className="text-green-700">Valor USD:</span>
              <span className="text-green-400 font-bold">${usdValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-green-700">Recibirás:</span>
              <span className="text-yellow-400 font-black">{pepeAmount.toLocaleString()} {TOKEN_NAME}</span>
            </div>
          </div>
        )}
      </div>

      {/* Wallet warning */}
      {wallet && !isWalletCompatible() && (
        <div className="mb-3 p-3 rounded-xl bg-yellow-900/20 border border-yellow-500/30 text-yellow-400 text-xs">
          Tu wallet ({wallet.type}) no es compatible con {currency}. Conecta{currency === "SOL" ? " Phantom" : " MetaMask o Trust Wallet"}.
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-3 p-3 rounded-xl bg-red-900/20 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Confirm step */}
      {step === "confirm" && (
        <div className="mb-4 p-4 rounded-xl bg-green-900/20 border border-green-500/40">
          <p className="text-green-300 font-bold mb-1 text-sm">Confirmar transacción</p>
          <p className="text-green-600 text-xs mb-2">Los fondos serán enviados a la wallet del proyecto.</p>
          <div className="text-xs text-green-700 break-all">
            <span className="text-green-600">Destino: </span>
            <span className="font-mono text-green-500">{CURRENCY_INFO[currency].treasury}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button onClick={handleCancel} className="p-2.5 rounded-xl border border-green-800 text-green-600 hover:bg-green-900/30 text-sm transition-all">
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              className="p-2.5 rounded-xl bg-green-500 text-black font-black text-sm hover:bg-green-400 transition-all"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      {/* Sending step */}
      {step === "sending" && (
        <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-green-900/20 border border-green-500/40">
          <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <span className="text-green-400 text-sm">Procesando en la blockchain...</span>
        </div>
      )}

      {/* Done step */}
      {step === "done" && txHash && (
        <div className="mb-4 p-4 rounded-xl bg-green-900/20 border border-green-500/40">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-green-400 font-bold text-sm">Transacción Exitosa</span>
          </div>
          <p className="text-green-700 text-xs break-all font-mono">{txHash.slice(0, 20)}...{txHash.slice(-10)}</p>
          <a
            href={explorerLink(txHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs text-green-500 hover:text-green-300 underline"
          >
            Ver en Explorer →
          </a>
        </div>
      )}

      {/* Main CTA */}
      {step === "idle" || step === "done" ? (
        wallet && isWalletCompatible() ? (
          <button
            onClick={handleBuy}
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full py-4 rounded-xl font-black text-lg text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
          >
            {step === "done" ? "Comprar Más" : `COMPRAR ${TOKEN_NAME}`}
          </button>
        ) : (
          <button
            onClick={onOpenWallet}
            className="w-full py-4 rounded-xl font-black text-lg text-black transition-all hover:brightness-110"
            style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
          >
            CONECTAR WALLET
          </button>
        )
      ) : null}

      {/* Destination info */}
      <div className="mt-4 p-3 rounded-xl bg-green-950/30 border border-green-900/40">
        <p className="text-xs text-green-700 text-center">
          Los fondos van directo a la wallet del proyecto para desarrollo, diseño y distribución de tokens.
        </p>
      </div>
    </div>
  );
}

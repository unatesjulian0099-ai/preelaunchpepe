import { useState } from "react";
import WalletModal from "@/components/WalletModal";
import BuyPanel from "@/components/BuyPanel";
import { WalletState, shortenAddress } from "@/lib/wallet";

import metamaskLogo from "@assets/MetaMask_Fox.svg_1776283101972.png";
import trustLogo from "@assets/images_(4)_1776283101974.png";
import phantomLogo from "@assets/images_(3)_1776283101977.png";
import walletconnectLogo from "@assets/images_(1)_1776283101979.png";
import tronlinkLogo from "@assets/46257271_1776283101980.png";

const STATS = [
  { label: "Holders", value: "42,069+" },
  { label: "Market Cap", value: "$1.2M" },
  { label: "Total Supply", value: "420B" },
  { label: "Status", value: "DEX Live" },
];

const TOKENOMICS = [
  { label: "Public Presale", pct: 40, color: "#22c55e" },
  { label: "DEX Liquidity", pct: 30, color: "#86efac" },
  { label: "Team & Dev", pct: 15, color: "#4ade80" },
  { label: "Marketing", pct: 10, color: "#16a34a" },
  { label: "Reserve", pct: 5, color: "#166534" },
];

const ROADMAP = [
  { q: "Q2 2025", title: "Launch", items: ["Public presale", "Audited smart contract", "Official website"], done: true },
  { q: "Q3 2025", title: "Growth", items: ["DEX listing", "10,000 holders", "Partnerships"], done: true },
  { q: "Q4 2025", title: "Expansion", items: ["CEX listing", "Mobile app", "DAO governance"], done: false },
  { q: "Q1 2026", title: "Ecosystem", items: ["PEPE NFT collection", "Staking rewards", "Layer 2 bridge"], done: false },
];

const TICKER_ITEMS = [
  "🐸 PEPE TO THE MOON",
  "💎 DIAMOND HANDS",
  "🚀 420B SUPPLY",
  "🔥 BURN MECHANISM",
  "🌙 NEXT 100X GEM",
  "🐸 PEPE ARMY STRONG",
  "💚 ALWAYS GREEN",
];

const WALLET_LOGOS = [
  { name: "MetaMask", logo: metamaskLogo },
  { name: "Phantom", logo: phantomLogo },
  { name: "Trust Wallet", logo: trustLogo },
  { name: "WalletConnect", logo: walletconnectLogo },
  { name: "TronLink", logo: tronlinkLogo },
];

export default function Home() {
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [wallet, setWallet] = useState<WalletState | null>(null);

  const tickerText = [...TICKER_ITEMS, ...TICKER_ITEMS].join("   ✦   ");

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <Stars />

      {/* Ticker */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-green-950/95 border-b border-green-700/40 py-2 backdrop-blur-sm">
        <div className="ticker-wrap">
          <div className="ticker-content text-green-400 font-bold text-sm tracking-wider">
            {tickerText}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{tickerText}
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-9 left-0 right-0 z-40 backdrop-blur-md bg-[#050f05]/85 border-b border-green-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PepeLogo size={38} />
            <div className="leading-none">
              <span className="text-lg font-black text-green-400 tracking-wider">LITTLE</span>
              <span className="text-lg font-black text-yellow-400 tracking-wider">PEPE</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-bold text-green-700">
            <a href="#about" className="hover:text-green-400 transition-colors">About</a>
            <a href="#tokenomics" className="hover:text-green-400 transition-colors">Tokenomics</a>
            <a href="#roadmap" className="hover:text-green-400 transition-colors">Roadmap</a>
            <a href="#buy" className="hover:text-green-400 transition-colors">Buy</a>
          </div>

          {wallet?.connected ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-900/40 border border-green-600/40">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-green-400 text-xs font-bold font-mono">{shortenAddress(wallet.address ?? "")}</span>
              </div>
              <button
                onClick={() => setWallet(null)}
                className="px-3 py-1.5 rounded-xl border border-green-800 text-green-700 text-xs hover:text-red-400 hover:border-red-700 transition-all font-bold"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={() => setWalletModalOpen(true)}
              className="px-5 py-2 rounded-xl font-black text-sm text-black transition-all hover:brightness-110 pulse-glow"
              style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
            >
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-16 px-4 relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-900/40 border border-green-600/40 text-green-400 text-xs font-bold mb-6">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              PRESALE ACTIVE — PHASE 2
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-none mb-4">
              <span className="text-white">THE </span>
              <span className="shimmer-text">MEME</span>
              <br />
              <span className="text-green-400 green-glow">THAT MOVES</span>
              <br />
              <span className="text-white">THE WORLD</span>
            </h1>

            <p className="text-green-600 text-lg max-w-lg mb-8 leading-relaxed">
              Little Pepe is the ultimate meme token of the crypto generation.
              Join 42,000+ holders and be part of the green revolution.
            </p>

            <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-8">
              <button
                onClick={() => document.getElementById("buy")?.scrollIntoView({ behavior: "smooth" })}
                className="px-8 py-3.5 rounded-xl font-black text-black text-lg transition-all hover:brightness-110"
                style={{ background: "linear-gradient(135deg, #22c55e, #86efac)" }}
              >
                Buy Now 🚀
              </button>
              <a
                href="#tokenomics"
                className="px-8 py-3.5 rounded-xl font-black text-green-400 text-lg border-2 border-green-600/50 hover:border-green-400 hover:bg-green-400/5 transition-all"
              >
                Read Whitepaper
              </a>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STATS.map((s) => (
                <div key={s.label} className="p-3 rounded-xl bg-green-950/40 border border-green-800/30 text-center card-glow">
                  <div className="text-lg font-black text-green-300">{s.value}</div>
                  <div className="text-xs text-green-700">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pepe art */}
          <div className="flex justify-center">
            <div className="relative">
              <div
                className="w-72 h-72 sm:w-96 sm:h-96 rounded-full flex items-center justify-center float-animation"
                style={{
                  background: "radial-gradient(circle, hsl(120 80% 10%) 0%, hsl(138 60% 5%) 70%)",
                  border: "2px solid hsl(120 80% 25% / 0.5)",
                  boxShadow: "0 0 80px hsl(120 80% 20% / 0.5), 0 0 160px hsl(120 80% 15% / 0.2)",
                }}
              >
                <PepeCharacter />
              </div>
              <div className="absolute inset-0 rounded-full border border-green-500/10 scale-110 animate-spin" style={{ animationDuration: "20s" }} />
              <div className="absolute inset-0 rounded-full border border-yellow-500/10 scale-125 animate-spin" style={{ animationDuration: "35s", animationDirection: "reverse" }} />
              <FloatingBadge className="-top-4 -right-4" delay="0s">🚀 100x</FloatingBadge>
              <FloatingBadge className="-bottom-4 -left-4" delay="1.5s">💎 HOLD</FloatingBadge>
              <FloatingBadge className="top-1/2 -right-14" delay="0.8s">🔥 HOT</FloatingBadge>
            </div>
          </div>
        </div>
      </section>

      {/* Supported wallets strip */}
      <div className="py-6 border-y border-green-900/30 bg-green-950/20">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center gap-4">
          <span className="text-green-700 text-sm font-bold whitespace-nowrap">Supported Wallets:</span>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            {WALLET_LOGOS.map((w) => (
              <div key={w.name} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-green-950/50 border border-green-800/30">
                <img src={w.logo} alt={w.name} className="w-6 h-6 object-contain" />
                <span className="text-green-500 text-xs font-bold">{w.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Buy Panel */}
      <section id="buy" className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-black text-white mb-3">
              Buy <span className="shimmer-text">LITTLE PEPE</span>
            </h2>
            <p className="text-green-600">Pay with ETH, USDT, or SOL — funds go straight to the project treasury.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <BuyPanel wallet={wallet} onOpenWallet={() => setWalletModalOpen(true)} />

            <div className="space-y-4">
              {/* How to buy */}
              <div className="p-5 rounded-2xl bg-green-950/30 border border-green-800/30 card-glow">
                <h3 className="text-green-300 font-black mb-4">How to Buy</h3>
                <div className="space-y-4">
                  {[
                    { n: "1", t: "Connect Your Wallet", d: "MetaMask or Trust Wallet for ETH/USDT — Phantom for SOL" },
                    { n: "2", t: "Choose Your Currency", d: "Select ETH, USDT (ERC-20), or SOL based on your wallet" },
                    { n: "3", t: "Enter Amount", d: "See exactly how many LPEPE tokens you'll receive in real time" },
                    { n: "4", t: "Confirm Transaction", d: "Your wallet will open — approve to complete the purchase" },
                  ].map((s) => (
                    <div key={s.n} className="flex gap-3">
                      <div className="w-7 h-7 rounded-full bg-green-900 border border-green-600 flex items-center justify-center text-green-400 font-black text-sm flex-shrink-0 mt-0.5">
                        {s.n}
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">{s.t}</div>
                        <div className="text-green-700 text-xs mt-0.5">{s.d}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Which wallet for which coin */}
              <div className="p-5 rounded-2xl bg-green-950/30 border border-green-800/30">
                <h3 className="text-green-300 font-black mb-3">Wallet Compatibility</h3>
                <div className="space-y-2">
                  {[
                    { logo: metamaskLogo, name: "MetaMask", supports: ["ETH", "USDT"], colors: ["#627EEA", "#26A17B"] },
                    { logo: phantomLogo, name: "Phantom", supports: ["SOL"], colors: ["#9945FF"] },
                    { logo: trustLogo, name: "Trust Wallet", supports: ["ETH", "USDT"], colors: ["#627EEA", "#26A17B"] },
                    { logo: walletconnectLogo, name: "WalletConnect", supports: ["ETH", "USDT"], colors: ["#627EEA", "#26A17B"] },
                    { logo: tronlinkLogo, name: "TronLink", supports: ["TRX"], colors: ["#FF060A"] },
                  ].map((w) => (
                    <div key={w.name} className="flex items-center gap-3 p-2.5 rounded-xl bg-green-950/40 border border-green-900/40">
                      <img src={w.logo} alt={w.name} className="w-7 h-7 object-contain flex-shrink-0" />
                      <span className="text-green-300 text-sm font-bold flex-1">{w.name}</span>
                      <div className="flex gap-1">
                        {w.supports.map((s, i) => (
                          <span
                            key={s}
                            className="text-[10px] font-black px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: w.colors[i] + "20", color: w.colors[i], border: `1px solid ${w.colors[i]}40` }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Treasury addresses */}
              <div className="p-5 rounded-2xl bg-green-950/30 border border-green-800/30">
                <h3 className="text-green-300 font-black mb-3">Project Treasury Addresses</h3>
                <div className="space-y-2">
                  <AddressItem network="ETH / USDT (ERC-20)" address="0x02747171e88EB36BbAa29Cc2908Aa8df701a077F" color="#627EEA" />
                  <AddressItem network="SOL (Solana)" address="Cnn6UtaSpk4ogKX7CzNYyZPsPMAeLJ9AMq5YRyrU8d9n" color="#9945FF" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-16 px-4 border-t border-green-900/30">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-black text-white mb-4">Why <span className="text-green-400">Little Pepe</span>?</h2>
          <p className="text-green-600 max-w-2xl mx-auto mb-12">
            More than a meme — a global community that believes in the power of humor and decentralization.
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: "🔒", title: "Audited Contract", desc: "Code verified and audited by independent third parties. No honeypots, no traps." },
              { icon: "🔥", title: "Auto Burn", desc: "2% of every transaction is automatically burned, reducing supply over time." },
              { icon: "🌐", title: "Multi-Chain", desc: "Available on Ethereum and Solana. Coming soon to BNB Chain and Polygon." },
              { icon: "💧", title: "Locked Liquidity", desc: "Liquidity is locked for 2 years. Your investment is protected from rug pulls." },
              { icon: "🗳️", title: "DAO Governance", desc: "Holders vote on important project decisions. Your voice matters." },
              { icon: "🎁", title: "Staking Rewards", desc: "Coming soon: earn extra tokens by staking your PEPE holdings." },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-2xl border border-green-800/30 bg-green-950/20 card-glow hover:border-green-600/50 transition-all">
                <div className="text-4xl mb-3">{f.icon}</div>
                <h3 className="text-white font-black mb-2">{f.title}</h3>
                <p className="text-green-700 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tokenomics */}
      <section id="tokenomics" className="py-16 px-4 border-t border-green-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-white mb-4">Tokenomics</h2>
            <p className="text-green-600">Total Supply: <span className="text-green-400 font-black">420,000,000,000 LPEPE</span></p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              {TOKENOMICS.map((t) => (
                <div key={t.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-green-300 font-bold">{t.label}</span>
                    <span className="font-black" style={{ color: t.color }}>{t.pct}%</span>
                  </div>
                  <div className="h-4 bg-green-950 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${t.pct}%`, backgroundColor: t.color }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center">
              <DonutChart data={TOKENOMICS} />
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="py-16 px-4 border-t border-green-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-white mb-4">Roadmap</h2>
            <p className="text-green-600">The path to the moon is mapped</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ROADMAP.map((r) => (
              <div
                key={r.q}
                className={`p-5 rounded-2xl border transition-all ${
                  r.done ? "border-green-500/50 bg-green-900/20" : "border-green-800/30 bg-green-950/20"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-black ${r.done ? "text-green-400" : "text-green-700"}`}>{r.q}</span>
                  {r.done && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                      ✓ Done
                    </span>
                  )}
                </div>
                <h3 className="text-white font-black mb-3">{r.title}</h3>
                <ul className="space-y-1.5">
                  {r.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-green-600">
                      <span className={r.done ? "text-green-400" : "text-green-800"}>▸</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-green-900/30 text-center">
        <div className="flex justify-center items-center gap-3 mb-4">
          <PepeLogo size={32} />
          <span className="text-xl font-black">
            <span className="text-green-400">LITTLE</span>
            <span className="text-yellow-400">PEPE</span>
          </span>
        </div>
        <div className="flex justify-center gap-5 text-green-700 text-sm mb-4">
          <a href="#" className="hover:text-green-400 transition-colors">Twitter / X</a>
          <a href="#" className="hover:text-green-400 transition-colors">Telegram</a>
          <a href="#" className="hover:text-green-400 transition-colors">Discord</a>
          <a href="#" className="hover:text-green-400 transition-colors">Whitepaper</a>
        </div>
        <p className="text-green-900 text-xs max-w-lg mx-auto">
          Cryptocurrencies are high-risk assets. Only invest what you can afford to lose. DYOR — Do Your Own Research.
        </p>
      </footer>

      {walletModalOpen && (
        <WalletModal
          onClose={() => setWalletModalOpen(false)}
          onConnected={(state) => {
            setWallet(state);
            setWalletModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

function FloatingBadge({ children, className, delay }: { children: React.ReactNode; className?: string; delay?: string }) {
  return (
    <div
      className={`absolute px-3 py-1.5 rounded-xl border border-green-500/40 bg-green-950/80 text-green-300 font-black text-xs backdrop-blur-sm float-animation ${className}`}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}

function AddressItem({ network, address, color }: { network: string; address: string; color: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="p-3 rounded-xl border border-green-900/40 bg-green-950/30">
      <div className="text-xs font-bold mb-1" style={{ color }}>{network}</div>
      <div className="flex items-center gap-2">
        <span className="text-green-700 text-xs font-mono truncate flex-1">{address}</span>
        <button onClick={copy} className="text-xs text-green-600 hover:text-green-400 flex-shrink-0 transition-colors font-bold">
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function Stars() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: (Math.random() * 4 + 2).toFixed(1),
    delay: (Math.random() * 5).toFixed(1),
  }));
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            "--duration": `${s.duration}s`,
            "--delay": `${s.delay}s`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

function PepeLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="48" fill="#22c55e" stroke="#16a34a" strokeWidth="2" />
      <ellipse cx="50" cy="58" rx="28" ry="22" fill="#15803d" />
      <circle cx="38" cy="40" r="10" fill="white" />
      <circle cx="62" cy="40" r="10" fill="white" />
      <circle cx="39" cy="41" r="6" fill="#1a1a2e" />
      <circle cx="63" cy="41" r="6" fill="#1a1a2e" />
      <circle cx="41" cy="39" r="2" fill="white" />
      <circle cx="65" cy="39" r="2" fill="white" />
      <ellipse cx="50" cy="65" rx="18" ry="8" fill="#86efac" />
      <path d="M 36 55 Q 50 70 64 55" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="30" cy="48" rx="8" ry="5" fill="#16a34a" />
      <ellipse cx="70" cy="48" rx="8" ry="5" fill="#16a34a" />
    </svg>
  );
}

function PepeCharacter() {
  return (
    <svg width="220" height="220" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="120" rx="60" ry="45" fill="#15803d" />
      <circle cx="100" cy="90" r="55" fill="#22c55e" />
      <ellipse cx="100" cy="88" rx="40" ry="30" fill="#16a34a" />
      <circle cx="82" cy="75" r="16" fill="white" />
      <circle cx="118" cy="75" r="16" fill="white" />
      <circle cx="83" cy="76" r="9" fill="#0f172a" />
      <circle cx="119" cy="76" r="9" fill="#0f172a" />
      <circle cx="85" cy="73" r="3" fill="white" />
      <circle cx="121" cy="73" r="3" fill="white" />
      <ellipse cx="100" cy="108" rx="28" ry="12" fill="#86efac" />
      <path d="M 80 95 Q 100 112 120 95" fill="none" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="55" cy="85" rx="12" ry="8" fill="#16a34a" />
      <ellipse cx="145" cy="85" rx="12" ry="8" fill="#16a34a" />
      <ellipse cx="80" cy="145" rx="18" ry="10" fill="#15803d" />
      <ellipse cx="120" cy="145" rx="18" ry="10" fill="#15803d" />
      <rect x="72" y="15" width="5" height="22" rx="2" fill="#fbbf24" transform="rotate(-10 74 26)" />
      <polygon points="65,13 77,13 71,3" fill="#fbbf24" />
    </svg>
  );
}

function DonutChart({ data }: { data: typeof TOKENOMICS }) {
  const total = data.reduce((a, b) => a + b.pct, 0);
  let cumulative = 0;
  const cx = 100, cy = 100, r = 80, inner = 50;

  const slices = data.map((item) => {
    const start = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    cumulative += item.pct;
    const end = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
    const ix1 = cx + inner * Math.cos(start), iy1 = cy + inner * Math.sin(start);
    const ix2 = cx + inner * Math.cos(end), iy2 = cy + inner * Math.sin(end);
    const large = item.pct / total > 0.5 ? 1 : 0;
    return {
      d: `M ${ix1} ${iy1} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix2} ${iy2} A ${inner} ${inner} 0 ${large} 0 ${ix1} ${iy1} Z`,
      color: item.color,
    };
  });

  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      {slices.map((s, i) => (
        <path key={i} d={s.d} fill={s.color} opacity={0.85} stroke="#0a1a0a" strokeWidth="1" />
      ))}
      <text x="100" y="96" textAnchor="middle" fill="white" fontSize="14" fontWeight="900">420B</text>
      <text x="100" y="112" textAnchor="middle" fill="#4ade80" fontSize="9">TOTAL SUPPLY</text>
    </svg>
  );
}

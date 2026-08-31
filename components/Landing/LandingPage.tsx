"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiCpu,
  FiCheck, FiArrowUpRight, FiZap, FiKey, FiShield, FiCode, FiLayers, FiRadio
} from "react-icons/fi";
import GameCardGrid from "../Games/GameCardGrid";
import APIDemoConsole from "./APIDemoConsole";
import HowItWorks from "./HowItWorks";
import IntegrationShowcase from "./IntegrationShowcase";
import HolographicController from "./HolographicController";
import LandingFAQ from "./LandingFAQ";

/* --- data --- */
const PRIORITY_SLUGS = [
  "pubg-mobile138",
  "genshin-impact742",
  "honor-of-kings57",
  "where-winds-meet280",
  "mobile-legends270",
  "wuthering-of-waves464",
  "free-fire128",
  "point-blank199"
];

const PARTNERS = [
  "MLBB Topup", "Meowji Official", "Scammers Official", "Yuji MLBB",
  "Topup Memo", "Vampenttic Games", "Tronics Official", "BlueBuff", "Happy Store",
  "Nexus Topup", "Apex Resellers", "Diamond Hub"
];

const STATS = [
  { value: "₹0",    label: "Setup Cost",  color: "#a855f7" },
  { value: "Free",  label: "API Access",  color: "#22c55e" },
  { value: "50+",   label: "Games",       color: "#3b82f6" },
  { value: "<1.2s", label: "Delivery",    color: "#f43f5e" },
  { value: "99.9%", label: "Uptime",      color: "#f59e0b" },
  { value: "24/7",  label: "Support",     color: "#ec4899" },
];

const GAME_CATEGORIES = [
  { id: "all", label: "All Games" },
  { id: "mlbb", label: "Mobile Legends" },
  { id: "ff", label: "Free Fire" },
  { id: "pubg", label: "PUBG Mobile" },
  { id: "rpg", label: "Gacha & RPG" },
];

/* --- shared section header --- */
function SectionLabel({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className="w-5 h-0.5 bg-[var(--accent)] rounded-full" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">{eyebrow}</span>
      </div>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-[900] tracking-tight uppercase leading-none">{children}</h2>
    </div>
  );
}

/* ======================================================= */
export default function LandingPage() {
  const [allGames, setAllGames] = useState<any[]>([]);
  const [displayedGames, setDisplayedGames] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch("/api/games");
        const json = await res.json();
        const all  = json?.data?.games || [];
        setAllGames(all);
        
        // Default priority list
        const priority = PRIORITY_SLUGS.map(s => all.find((g: any) => g.gameSlug === s)).filter(Boolean);
        setDisplayedGames(priority.length > 0 ? priority : all.slice(0, 8));
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const handleFilter = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === "all") {
      const priority = PRIORITY_SLUGS.map(s => allGames.find((g: any) => g.gameSlug === s)).filter(Boolean);
      setDisplayedGames(priority.length > 0 ? priority : allGames.slice(0, 8));
      return;
    }

    const filtered = allGames.filter((g: any) => {
      const name = (g?.gameName || "").toLowerCase();
      const slug = (g?.gameSlug || "").toLowerCase();
      if (catId === "mlbb") return name.includes("mobile legends") || name.includes("mlbb") || slug.includes("mobile-legends");
      if (catId === "ff") return name.includes("free fire") || slug.includes("free-fire");
      if (catId === "pubg") return name.includes("pubg") || slug.includes("pubg");
      if (catId === "rpg") return name.includes("genshin") || name.includes("honkai") || name.includes("wuthering") || name.includes("winds");
      return true;
    });
    setDisplayedGames(filtered.length > 0 ? filtered : allGames.slice(0, 8));
  };

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] min-h-screen font-sans overflow-x-hidden">

      {/* ── HERO SECTION ── */}
      <section className="relative pt-8 pb-16 sm:pt-12 sm:pb-24 md:pt-16 md:pb-28 overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:30px_30px] pointer-events-none opacity-50" />
        <div
          className="absolute top-0 right-0 w-[55vw] h-[55vw] max-w-[620px] max-h-[620px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse at top right, rgba(var(--accent-rgb),0.15) 0%, transparent 65%)" }}
        />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 grid md:grid-cols-12 gap-8 md:gap-12 items-center">

          {/* LEFT COLUMN */}
          <div className="md:col-span-6 flex flex-col gap-4 sm:gap-5 order-1 min-w-0 w-full">

            {/* Live Status Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 self-start px-3 sm:px-4 py-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 backdrop-blur-xl max-w-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[var(--accent)] truncate">
                ⚡ Instant Game Top-Up API Aggregator
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-2xl min-[400px]:text-3xl sm:text-4xl md:text-5xl font-[900] leading-[1.12] tracking-tight uppercase break-words">
              Automated Game Top-Up{" "}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[var(--accent)] via-purple-400 to-pink-500 bg-clip-text text-transparent italic inline-block sm:inline">
                For Stores &amp; Resellers
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-md break-words">
              Plug into high-speed API infrastructure to deliver Mobile Legends, Free Fire, PUBG, and 50+ titles in under 1.2 seconds. Zero setup fee, live player ID check, and instant webhook confirmations.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5 sm:gap-3 pt-1">

              {/* Primary CTA */}
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group relative inline-flex items-center justify-center gap-2 sm:gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 shadow-lg shadow-purple-500/20"
                style={{
                  background: "linear-gradient(135deg, #a855f7 0%, #9333ea 50%, #7c3aed 100%)",
                  boxShadow: "0 0 0 1px rgba(168,85,247,0.4), 0 4px 24px rgba(168,85,247,0.35), inset 0 1px 0 rgba(255,255,255,0.25)",
                  color: "#ffffff"
                }}
              >
                <span className="relative z-10 !text-white font-black drop-shadow-sm">Get API Keys</span>
                <FiArrowRight size={13} className="relative z-10 !text-white group-hover:translate-x-1 transition-transform duration-200" />
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #9333ea 100%)" }} />
              </Link>

              {/* Secondary CTA */}
              <Link
                href="/games"
                className="group inline-flex items-center justify-center gap-2 sm:gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest transition-all active:scale-95 border border-[var(--accent)]/25 bg-[var(--accent)]/6 hover:border-[var(--accent)]/60 hover:bg-[var(--accent)]/12 text-[var(--foreground)]"
              >
                View Rates
                <FiArrowRight size={13} className="group-hover:translate-x-1 transition-transform duration-200 text-[var(--accent)]" />
              </Link>

              {/* Docs Link */}
              <Link
                href="/api-docs.html"
                target="_blank"
                className="group inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest transition-all active:scale-95 border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/30"
              >
                API Docs
                <FiArrowUpRight size={13} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>

            {/* Metrics Ribbon */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-4 sm:pt-5 border-t border-[var(--border)]">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all"
                >
                  <span className="text-[11px] sm:text-xs font-[900] font-mono tabular-nums" style={{ color: s.color }}>{s.value}</span>
                  <span className="text-[8px] sm:text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive Code Console */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-6 order-2 w-full min-w-0 max-w-full"
          >
            <APIDemoConsole />
          </motion.div>

        </div>
      </section>

      {/* ── PARTNERS MARQUEE ── */}
      <section className="py-8 sm:py-10 border-b border-[var(--border)] overflow-hidden relative bg-[var(--card)]/20">
        <div className="absolute inset-y-0 left-0 w-24 sm:w-36 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 sm:w-36 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[8.5px] sm:text-[9px] font-black uppercase tracking-[0.45em] text-[var(--muted)]/70 mb-5">
          Powering Game Stores &amp; Bot Networks Across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all cursor-default shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] flex-shrink-0" />
              <span className="text-[10px] font-bold text-[var(--foreground)]/80 whitespace-nowrap">{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS IN 3 STEPS ── */}
      <HowItWorks />

      {/* ── GAME TOP-UP CATALOG ── */}
      <section className="py-16 sm:py-24 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div>
              <SectionLabel eyebrow="Supported Titles">
                Instant Top-Up <span className="text-[var(--accent)]">Catalog</span>
              </SectionLabel>
              <p className="text-xs text-[var(--muted)] mt-1.5 max-w-md">
                Direct server-to-server top-ups with region validation and zero latency.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div 
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {GAME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? "bg-[var(--accent)] text-white shadow-md shadow-purple-500/25"
                      : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <Link
                href="/games"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider bg-[var(--card)] border border-[var(--border)] text-[var(--accent)] hover:border-[var(--accent)]/50 whitespace-nowrap"
              >
                All 50+ Games <FiArrowRight size={10} />
              </Link>
            </div>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-2 min-[440px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-[var(--card)] animate-pulse border border-[var(--border)]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 min-[440px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {displayedGames.map((game, i) => (
                <GameCardGrid
                  key={game?.gameSlug || i}
                  game={game}
                  isOutOfStock={() => false}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── API CAPABILITIES BENTO GRID ── */}
      <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[300px] rounded-full blur-[140px] pointer-events-none"
          style={{ background: "rgba(var(--accent-rgb), 0.05)" }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
            <SectionLabel eyebrow="High-Speed Core">
              API Infrastructure &amp; <span className="text-[var(--accent)]">Capabilities</span>
            </SectionLabel>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              View API Documentation <FiArrowUpRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Bento 1: Auto Delivery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 p-5 sm:p-7 md:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-6 group relative overflow-hidden min-w-0"
            >
              <div
                className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl transition-all duration-500 group-hover:scale-125 pointer-events-none"
                style={{ background: "rgba(var(--accent-rgb), 0.08)" }}
              />
              <div>
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      Sub-Second Engine
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live Clusters
                    </span>
                  </div>
                  <FiZap size={18} className="text-[var(--accent)]" />
                </div>
                <h3 className="text-lg sm:text-xl font-[900] tracking-tight uppercase mb-2 break-words">Ultra-Fast Automatic Delivery (&lt;1.2s)</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-xl break-words">
                  Connect your store, app, or bot once and deliver Mobile Legends, Free Fire, PUBG, HOK, and 50+ games automatically in real-time.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-5 border-t border-[var(--border)]">
                {[
                  { val: "1.18s",  label: "Avg Fulfillment", color: "text-[var(--accent)]" },
                  { val: "99.99%", label: "Success Rate",    color: "text-emerald-400" },
                  { val: "50+",    label: "Supported Games", color: "text-purple-400" },
                ].map(m => (
                  <div key={m.label} className="min-w-0">
                    <div className={`text-base sm:text-xl font-[900] tabular-nums truncate ${m.color}`}>{m.val}</div>
                    <div className="text-[7.5px] sm:text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)] mt-0.5 truncate">{m.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Bento 2: Player ID Check */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="p-5 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between gap-5 min-w-0"
            >
              <div>
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Pre-Order Check
                  </span>
                  <FiCheck size={17} className="text-blue-400" />
                </div>
                <h3 className="text-base sm:text-lg font-[900] tracking-tight uppercase mb-2 break-words">Live Player Nickname Lookup</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed break-words">
                  Verify Player ID and Zone ID live before placing an order to avoid wrong top-ups and customer chargebacks.
                </p>
              </div>
              <div 
                className="p-2.5 sm:p-3 rounded-xl bg-black/60 border border-white/[0.08] font-mono text-[9px] text-emerald-300 space-y-1 overflow-x-auto no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <div className="truncate">GET /api/service/validate</div>
                <div className="text-gray-400 truncate">✔ Player: "MythicGlory_99" (Asia)</div>
              </div>
            </motion.div>

            {/* Bento 3: Reseller Tier Discounts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16 }}
              className="p-5 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between gap-5 min-w-0"
            >
              <div>
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Tiered Pricing
                  </span>
                  <FiCpu size={17} className="text-amber-400" />
                </div>
                <h3 className="text-base sm:text-lg font-[900] tracking-tight uppercase mb-2 break-words">Reseller Bulk Discounts</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed break-words">
                  Get up to 5% extra discount on high volume top-ups. Instant wallet recharge via UPI QR and USDT (TRC20/BEP20).
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] text-[9px] font-black uppercase tracking-wider">
                <span className="text-[var(--muted)]">Auto Wallet Credit</span>
                <span className="text-amber-400">Instant UPI &amp; USDT</span>
              </div>
            </motion.div>

            {/* Bento 4: Live Notifications & Webhooks */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.24 }}
              className="md:col-span-2 p-5 sm:p-7 md:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-purple-500/30 transition-all min-w-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-3 sm:mb-4">
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      Webhook Streams
                    </span>
                    <span className="text-[8.5px] font-mono text-gray-400">order.completed</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-[900] tracking-tight uppercase mb-2 break-words">Instant Order Webhooks</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed max-w-md break-words">
                    Get signed webhook event payloads dispatched directly to your backend or bot the moment diamonds are credited.
                  </p>
                </div>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="group relative inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3 rounded-2xl font-black text-[10px] sm:text-[11px] uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 flex-shrink-0 shadow-lg shadow-purple-500/20 w-full sm:w-auto"
                  style={{
                    background: "linear-gradient(135deg, #a855f7 0%, #9333ea 50%, #7c3aed 100%)",
                    boxShadow: "0 0 0 1px rgba(168,85,247,0.4), 0 4px 20px rgba(168,85,247,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
                    color: "#ffffff"
                  }}
                >
                  <FiKey size={13} className="relative z-10 !text-white" />
                  <span className="relative z-10 !text-white font-black drop-shadow-sm">Get API Keys</span>
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── INTEGRATION SHOWCASE / SDK PLAYGROUND ── */}
      <IntegrationShowcase />

      {/* ── HOLOGRAPHIC ECOSYSTEM CONTROLLER ── */}
      <section className="py-16 sm:py-24 border-b border-[var(--border)] bg-[var(--card)]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="text-center mb-10 sm:mb-14">
            <SectionLabel eyebrow="Complete Gaming Engine">
              The Complete <span className="text-[var(--accent)]">Gaming Ecosystem</span>
            </SectionLabel>
            <p className="text-xs sm:text-sm text-[var(--muted)] max-w-md mx-auto mt-2 leading-relaxed">
              Interact with the controller to explore how BlueBuff connects game servers, payment gateways, websites, and automated bots.
            </p>
          </div>
          <HolographicController />
        </div>
      </section>

      {/* ── DEVELOPER FAQ ── */}
      <LandingFAQ />

      {/* ── BOTTOM HIGH-IMPACT CONVERSION CTA ── */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl border border-[var(--accent)]/30 overflow-hidden shadow-2xl"
            style={{
              background: "linear-gradient(135deg, rgba(var(--accent-rgb),0.09) 0%, var(--background) 50%, rgba(var(--accent-rgb),0.05) 100%)"
            }}
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/60 to-transparent" />
            <div
              className="absolute -top-28 -left-28 w-72 h-72 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(var(--accent-rgb),0.15)" }}
            />
            <div
              className="absolute -bottom-28 -right-28 w-72 h-72 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(var(--accent-rgb),0.1)" }}
            />

            <div className="relative p-6 sm:p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
              <div className="space-y-3 sm:space-y-4 max-w-xl">
                <div className="flex items-center justify-center md:justify-start gap-2 text-[10px] font-bold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live in under 24 hours
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-[900] tracking-tight uppercase leading-tight">
                  Launch Your Game <span className="text-[var(--accent)]">Top-Up Store</span> Today
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed break-words">
                  Whether you need raw high-speed API keys or a complete branded store website with WhatsApp and Telegram bots — we provide the complete infrastructure.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-3 flex-shrink-0 w-full sm:w-auto">
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="group relative inline-flex items-center justify-center gap-3 px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 shadow-xl shadow-purple-500/25"
                  style={{
                    background: "linear-gradient(135deg, #a855f7 0%, #9333ea 50%, #7c3aed 100%)",
                    boxShadow: "0 0 0 1px rgba(168,85,247,0.5), 0 8px 32px rgba(168,85,247,0.4), inset 0 1px 0 rgba(255,255,255,0.25)",
                    color: "#ffffff"
                  }}
                >
                  <span className="relative z-10 !text-white font-black drop-shadow-sm">Generate Free API Keys</span>
                  <FiArrowRight size={15} className="relative z-10 !text-white group-hover:translate-x-1 transition-transform duration-200" />
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #9333ea 100%)" }} />
                </Link>
                <Link
                  href="/services"
                  className="text-center text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors py-2"
                >
                  Custom Store &amp; Bot Development &#x2192;
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
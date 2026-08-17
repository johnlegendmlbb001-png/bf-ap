"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiShield, FiCpu, FiCode,
  FiCheck, FiTrendingUp, FiArrowUpRight, FiMessageCircle, FiSend,
  FiZap
} from "react-icons/fi";
import GameCardGrid from "../Games/GameCardGrid";
import APIDemoConsole from "./APIDemoConsole";


/* ─── tiny helpers ─── */
const PRIORITY_SLUGS = [
  "pubg-mobile138",
  "genshin-impact742",
  "honor-of-kings57",
  "where-winds-meet280",
  "mobile-legends270",
  "wuthering-of-waves464",
];

const PARTNERS = [
  "MLBB Topup","Meowji Official","Scammers Official","Yuji MLBB",
  "Topup Memo","Vampenttic Games","Tronics Official","BlueBuff","Happy Store",
];

const STATS = [
  { value: "₹0",    label: "Setup Cost",  color: "#a855f7" },
  { value: "Free",  label: "API Access",  color: "#22c55e" },
  { value: "10+",   label: "Clients",     color: "#3b82f6" },
  { value: "99.9%", label: "Uptime",      color: "#f59e0b" },
  { value: "24/7",  label: "Support",     color: "#ec4899" },
];



const SERVICES = [
  {
    icon: FiCpu,
    tag: "API",
    title: "Game Top-Up API",
    desc: "Connect to game top-ups instantly. Fast, automatic, and always online.",
    items: ["Auto delivery", "Many games", "Live updates"],
  },
  {
    icon: FiCode,
    tag: "WEB",
    title: "Custom Stores",
    desc: "We build fast, beautiful game stores for your business.",
    items: ["Admin dashboard", "SEO ready", "Mobile first"],
    highlight: true,
  },
  {
    icon: FiTrendingUp,
    tag: "GROWTH",
    title: "Marketing & SEO",
    desc: "Get more customers with smart online marketing.",
    items: ["Search ranking", "Social ads", "Brand kit"],
  },
  {
    icon: FiMessageCircle,
    tag: "BOTS",
    title: "WhatsApp Bots",
    desc: "Automated customer support. 1.5/mo or 1% of revenue.",
    items: ["Instant replies", "24/7 online", "Auto orders"],
  },
  {
    icon: FiSend,
    tag: "BOTS",
    title: "Telegram Bots",
    desc: "Fast Telegram bot integration. 1/mo or 1% of revenue.",
    items: ["Secure", "Group management", "Instant alerts"],
  },
];

/* ═══════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [games, setGames]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch("/api/games");
        const json = await res.json();
        const all  = json?.data?.games || [];
        setGames(
          PRIORITY_SLUGS.map(s => all.find((g: any) => g.gameSlug === s)).filter(Boolean)
        );
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] min-h-screen font-sans overflow-x-hidden selection:bg-[var(--accent)]/20">

      {/* ═══════ HERO ═══════ */}
      <section className="relative pt-8 pb-16 md:pt-14 md:pb-20 flex flex-col justify-center overflow-hidden border-b border-[var(--border)]">

        {/* Modern ambient grid overlay & radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:28px_28px] pointer-events-none opacity-60" />
        <div
          className="absolute top-0 right-0 w-[60vw] h-[60vw] max-w-[650px] max-h-[650px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at top right, rgba(var(--accent-rgb), 0.15) 0%, transparent 70%)",
          }}
        />
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/50 to-transparent z-10" />

        {/* content grid */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 pt-2 pb-6 md:pt-4 md:pb-8 grid md:grid-cols-2 gap-8 md:gap-12 items-center min-w-0 max-w-full overflow-hidden">

          {/* ── LEFT: text ── */}
          <div className="flex flex-col gap-4 md:gap-6 order-1 md:order-1 min-w-0 max-w-full overflow-hidden">

            {/* eyebrow pill */}
            <div className="inline-flex items-center gap-2.5 self-start px-4 py-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 backdrop-blur-xl shadow-[0_0_20px_rgba(var(--accent-rgb),0.15)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse shadow-[0_0_8px_var(--accent)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                ⚡ Instant Game Top-Up API
              </span>
            </div>

            {/* headline */}
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-[1000] leading-[1.1] tracking-[-0.03em] uppercase text-[var(--foreground)] break-words max-w-full">
              AUTOMATED GAME TOP-UP
              <br />
              <span className="bg-gradient-to-r from-[var(--accent)] via-purple-400 to-pink-500 bg-clip-text text-transparent italic font-[1000]">
                FOR STORES & RESELLERS
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-lg">
              Connect your website or bot to deliver Mobile Legends, Free Fire, PUBG, and 50+ games automatically. Zero setup cost, 24/7 instant delivery.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mt-1">
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-95 transition-all shadow-[0_0_25px_rgba(var(--accent-rgb),0.3)] hover:shadow-[0_0_35px_rgba(var(--accent-rgb),0.5)]"
              >
                <span style={{ color: "#000000" }} className="text-black font-[1000] uppercase tracking-wider text-xs">GET API KEYS</span>
                <FiArrowRight size={14} className="text-black group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/games"
                className="group flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-md hover:border-[var(--accent)]/50 active:scale-95 transition-all"
              >
                <span className="font-bold text-xs uppercase tracking-wider text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors">VIEW RATES</span>
                <FiArrowRight size={13} className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </Link>

              <Link
                href="/api-docs.html"
                target="_blank"
                className="group flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md hover:border-[var(--accent)]/50 active:scale-95 transition-all"
              >
                <span className="font-bold text-xs uppercase tracking-wider text-[var(--muted)] group-hover:text-[var(--foreground)] transition-colors">API DOCS</span>
                <FiArrowUpRight size={13} className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors" />
              </Link>
            </div>

            {/* Inline stats strip */}
            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[var(--border)]">
              {STATS.map((s) => (
                <div key={s.label} className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--card)]/40 border border-[var(--border)] hover:border-[var(--accent)]/40 hover:-translate-y-0.5 transition-all duration-200 backdrop-blur-sm">
                  <span className="text-xs font-[1000] font-mono" style={{ color: s.color }}>{s.value}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">{s.label}</span>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT: API Interactive Terminal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col gap-4 relative w-full max-w-full overflow-hidden mt-4 md:mt-0 order-2 md:order-2"
          >
            <APIDemoConsole />
          </motion.div>

        </div>

        {/* scroll indicator */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-1.5 opacity-20">
          <div className="w-[1px] h-7 bg-[var(--foreground)] animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[var(--muted)]">scroll</span>
        </div>
      </section>

      {/* ═══════ GAMES ═══════ */}
      <section id="games-section" className="py-16 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 md:px-10">

          {/* header */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-5 h-[2px] bg-[var(--accent)]" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Top-Up Games</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-[1000] tracking-tighter uppercase">
                Instant <span className="text-[var(--accent)]">Delivery</span>
              </h2>
            </div>
            <Link
              href="/games"
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              All Games <FiArrowRight size={11} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-[var(--card)]/30 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {games.map((game, i) => (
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

      {/* ═══════ PARTNERS MARQUEE ═══════ */}
      <section className="py-8 border-b border-[var(--border)] overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[9px] font-black uppercase tracking-[0.45em] text-[var(--muted)]/60 mb-5">
          Trusted across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card)]/30 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all cursor-default"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]/60 flex-shrink-0" />
              <span className="text-[10px] font-bold text-[var(--muted)] whitespace-nowrap hover:text-[var(--foreground)] transition-colors">{name}</span>
            </div>
          ))}
        </div>
      </section>



      {/* ═══════ API INFRASTRUCTURE BENTO GRID ═══════ */}
      <section className="py-20 border-b border-[var(--border)] relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-[var(--accent)]/4 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">

          {/* header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-5 h-[2px] bg-[var(--accent)]" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">API Features</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-[1000] tracking-tighter uppercase leading-none">
                API FEATURES & <span className="text-[var(--accent)]">CAPABILITIES</span>
              </h2>
            </div>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              View API Docs <FiArrowUpRight size={13} />
            </Link>
          </div>

          {/* BENTO GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Bento 1: Large Feature Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 p-7 md:p-9 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between group relative overflow-hidden"
            >
              <div className="absolute -top-20 -right-20 w-52 h-52 bg-[var(--accent)]/8 rounded-full blur-3xl group-hover:bg-[var(--accent)]/15 transition-all" />
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      AUTOMATIC RECHARGE DELIVERY
                    </span>
                    {/* Live status badge */}
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE
                    </span>
                  </div>
                  <FiZap size={20} className="text-[var(--accent)]" />
                </div>
                <h3 className="text-xl md:text-2xl font-[1000] tracking-tighter uppercase mb-2">
                  FAST AUTOMATIC DELIVERY (&lt; 1.5s)
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-xl">
                  Connect your store, app, or bot once and deliver Mobile Legends, Free Fire, PUBG, HOK, and 50+ games automatically in seconds.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-7 pt-5 border-t border-[var(--border)]">
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-[var(--accent)]">1.2s</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Avg Delivery Speed</div>
                </div>
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-emerald-400">99.99%</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Success Rate</div>
                </div>
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-purple-400">50+</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Games Supported</div>
                </div>
              </div>
            </motion.div>

            {/* Bento 2: Player ID Validation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="p-7 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    PLAYER ID CHECK
                  </span>
                  <FiCheck size={18} className="text-blue-400" />
                </div>
                <h3 className="text-lg font-[1000] tracking-tighter uppercase mb-2">
                  AUTOMATIC PLAYER NAME CHECK
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Verify Player ID and Zone ID live before placing an order to prevent wrong top-ups.
                </p>
              </div>

              <div className="mt-5 p-3 rounded-2xl bg-black/60 border border-white/8 font-mono text-[9px] text-emerald-300 space-y-1">
                <div>GET /api/service/validate</div>
                <div className="text-gray-400">✔ Player Name: "MythicGlory_99"</div>
              </div>
            </motion.div>

            {/* Bento 3: Reseller Wallet & Margin */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-7 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    RESELLER DISCOUNTS
                  </span>
                  <FiCpu size={18} className="text-amber-400" />
                </div>
                <h3 className="text-lg font-[1000] tracking-tighter uppercase mb-2">
                  BULK DISCOUNTS FOR RESELLERS
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Get up to 5% extra discount on bulk top-ups. Quick wallet recharge using UPI and USDT.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between pt-4 border-t border-[var(--border)] text-[9px] font-black uppercase tracking-wider">
                <span className="text-[var(--muted)]">Wallet Recharge</span>
                <span className="text-amber-400">Instant UPI & USDT</span>
              </div>
            </motion.div>

            {/* Bento 4: Live Webhooks */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="md:col-span-2 p-7 md:p-9 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-purple-500/30 transition-all flex flex-col justify-between group relative overflow-hidden"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      LIVE NOTIFICATIONS
                    </span>
                  </div>
                  <h3 className="text-xl font-[1000] tracking-tighter uppercase mb-2">
                    INSTANT ORDER UPDATES
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed max-w-md">
                    Get instant notifications sent to your website or bot as soon as a top-up is completed.
                  </p>
                </div>

                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] hover:brightness-110 active:scale-95 transition-all text-center shadow-lg flex items-center justify-center flex-shrink-0"
                >
                  <span style={{ color: "#000000" }} className="text-black font-[1000] uppercase tracking-wider text-xs">Get API Keys →</span>
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl border border-[var(--accent)]/20 overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(var(--accent-rgb),0.08) 0%, var(--background) 50%, rgba(var(--accent-rgb),0.04) 100%)"
            }}
          >
            {/* ambient glow */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/50 to-transparent" />
            <div className="absolute -top-32 -left-32 w-72 h-72 bg-[var(--accent)]/8 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-10 p-8 md:p-12">
              <div className="space-y-4 max-w-xl">
                {/* live indicator */}
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Start selling in 24 hours
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-5 h-[2px] bg-[var(--accent)]" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Ready to start?</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-[1000] tracking-tighter uppercase leading-none">
                  Start Your Game<br />
                  <span className="text-[var(--accent)]">Store</span> Today
                </h2>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  We build game top-up websites, APIs, and Telegram/WhatsApp bots for your business.
                </p>
              </div>

              <div className="flex flex-col gap-3 flex-shrink-0 w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="group flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-[var(--accent)] hover:brightness-110 active:scale-95 transition-all w-full shadow-lg shadow-[var(--accent)]/20"
                >
                  <span style={{ color: "#000000" }} className="text-black font-[1000] uppercase tracking-wider text-xs md:text-sm">CONTACT US</span>
                  <span className="w-6 h-6 rounded-full bg-black/15 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <FiArrowRight size={12} style={{ color: "#000000" }} />
                  </span>
                </Link>
                <Link
                  href="/services"
                  className="text-center text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors py-2"
                >
                  View All Services →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiCpu,
  FiCheck, FiArrowUpRight, FiZap, FiKey,
} from "react-icons/fi";
import GameCardGrid from "../Games/GameCardGrid";
import APIDemoConsole from "./APIDemoConsole";

/* --- data --- */
const PRIORITY_SLUGS = [
  "pubg-mobile138",
  "genshin-impact742",
  "honor-of-kings57",
  "where-winds-meet280",
  "mobile-legends270",
  "wuthering-of-waves464",
];

const PARTNERS = [
  "MLBB Topup", "Meowji Official", "Scammers Official", "Yuji MLBB",
  "Topup Memo", "Vampenttic Games", "Tronics Official", "BlueBuff", "Happy Store",
];

const STATS = [
  { value: "\u20B90",    label: "Setup Cost",  color: "#a855f7" },
  { value: "Free",  label: "API Access",  color: "#22c55e" },
  { value: "10+",   label: "Clients",     color: "#3b82f6" },
  { value: "99.9%", label: "Uptime",      color: "#f59e0b" },
  { value: "24/7",  label: "Support",     color: "#ec4899" },
];

/* --- shared section header --- */
function SectionLabel({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className="w-5 h-0.5 bg-[var(--accent)] rounded-full" />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">{eyebrow}</span>
      </div>
      <h2 className="text-2xl md:text-3xl font-[900] tracking-tight uppercase leading-none">{children}</h2>
    </div>
  );
}

/* ======================================================= */
export default function LandingPage() {
  const [games, setGames]     = useState<any[]>([]);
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
    <div className="bg-[var(--background)] text-[var(--foreground)] min-h-screen font-sans overflow-x-hidden">

      {/* HERO */}
      <section className="relative pt-10 pb-20 md:pt-16 md:pb-24 overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1px)] [background-size:30px_30px] pointer-events-none opacity-50" />
        <div
          className="absolute top-0 right-0 w-[55vw] h-[55vw] max-w-[580px] max-h-[580px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse at top right, rgba(var(--accent-rgb),0.12) 0%, transparent 65%)" }}
        />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/40 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-5 md:px-10 grid md:grid-cols-2 gap-10 md:gap-16 items-center">

          {/* LEFT */}
          <div className="flex flex-col gap-5 order-1">

            {/* eyebrow pill */}
            <div className="inline-flex items-center gap-2 self-start px-4 py-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 backdrop-blur-xl">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent)]">
                &#x26A1; Instant Game Top-Up API
              </span>
            </div>

            {/* headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-[900] leading-[1.08] tracking-tight uppercase">
              Automated Game Top-Up
              <br />
              <span className="bg-gradient-to-r from-[var(--accent)] via-purple-400 to-pink-500 bg-clip-text text-transparent italic">
                For Stores &amp; Resellers
              </span>
            </h1>

            <p className="text-sm text-[var(--muted)] leading-relaxed max-w-md">
              Connect your website or bot to deliver Mobile Legends, Free Fire, PUBG, and 50+ games automatically. Zero setup cost, 24/7 instant delivery.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3">

              {/* Primary CTA */}
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 shadow-lg shadow-purple-500/20"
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

              {/* Secondary */}
              <Link
                href="/games"
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 border border-[var(--accent)]/25 bg-[var(--accent)]/6 hover:border-[var(--accent)]/60 hover:bg-[var(--accent)]/12 text-[var(--foreground)]"
              >
                View Rates
                <FiArrowRight size={13} className="group-hover:translate-x-1 transition-transform duration-200 text-[var(--accent)]" />
              </Link>

              {/* Tertiary */}
              <Link
                href="/api-docs.html"
                target="_blank"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--accent)]/30"
              >
                API Docs
                <FiArrowUpRight size={13} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-200" />
              </Link>
            </div>

            {/* stats strip */}
            <div className="flex flex-wrap gap-2 pt-5 border-t border-[var(--border)]">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all"
                >
                  <span className="text-xs font-[900] font-mono tabular-nums" style={{ color: s.color }}>{s.value}</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: API Console */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="order-2 w-full"
          >
            <APIDemoConsole />
          </motion.div>

        </div>
      </section>

      {/* GAMES */}
      <section className="py-20 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="flex items-end justify-between mb-10">
            <SectionLabel eyebrow="Top-Up Games">
              Instant <span className="text-[var(--accent)]">Delivery</span>
            </SectionLabel>
            <Link
              href="/games"
              className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              All Games <FiArrowRight size={11} />
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-[var(--card)] animate-pulse border border-[var(--border)]" />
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

      {/* PARTNERS MARQUEE */}
      <section className="py-10 border-b border-[var(--border)] overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[9px] font-black uppercase tracking-[0.45em] text-[var(--muted)]/60 mb-6">
          Trusted across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all cursor-default"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]/50 flex-shrink-0" />
              <span className="text-[10px] font-semibold text-[var(--muted)] whitespace-nowrap">{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* API FEATURES BENTO GRID */}
      <section className="py-20 border-b border-[var(--border)] relative overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[280px] rounded-full blur-[140px] pointer-events-none"
          style={{ background: "rgba(var(--accent-rgb), 0.04)" }}
        />
        <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <SectionLabel eyebrow="API Features">
              API Features &amp; <span className="text-[var(--accent)]">Capabilities</span>
            </SectionLabel>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              View API Docs <FiArrowUpRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            {/* Bento 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 p-7 md:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-7 group relative overflow-hidden"
            >
              <div
                className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl transition-all duration-500 group-hover:scale-125"
                style={{ background: "rgba(var(--accent-rgb), 0.07)" }}
              />
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      Auto Delivery
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Live
                    </span>
                  </div>
                  <FiZap size={18} className="text-[var(--accent)]" />
                </div>
                <h3 className="text-xl font-[900] tracking-tight uppercase mb-2">Fast Automatic Delivery (&lt;1.5s)</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-xl">
                  Connect your store, app, or bot once and deliver Mobile Legends, Free Fire, PUBG, HOK, and 50+ games automatically in seconds.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border)]">
                {[
                  { val: "1.2s",   label: "Avg Delivery",    color: "text-[var(--accent)]" },
                  { val: "99.99%", label: "Success Rate",    color: "text-emerald-400" },
                  { val: "50+",    label: "Games Supported", color: "text-purple-400" },
                ].map(m => (
                  <div key={m.label}>
                    <div className={`text-xl font-[900] tabular-nums ${m.color}`}>{m.val}</div>
                    <div className="text-[8.5px] font-bold uppercase tracking-wider text-[var(--muted)] mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Bento 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Player ID Check
                  </span>
                  <FiCheck size={17} className="text-blue-400" />
                </div>
                <h3 className="text-lg font-[900] tracking-tight uppercase mb-2">Auto Player Name Check</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Verify Player ID and Zone ID live before placing an order to prevent wrong top-ups.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-black/50 border border-white/[0.08] font-mono text-[9px] text-emerald-300 space-y-1">
                <div>GET /api/service/validate</div>
                <div className="text-gray-400">&#x2714; Player: "MythicGlory_99"</div>
              </div>
            </motion.div>

            {/* Bento 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16 }}
              className="p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Reseller Discounts
                  </span>
                  <FiCpu size={17} className="text-amber-400" />
                </div>
                <h3 className="text-lg font-[900] tracking-tight uppercase mb-2">Bulk Discounts for Resellers</h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Get up to 5% extra discount on bulk top-ups. Quick wallet recharge via UPI and USDT.
                </p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] text-[9px] font-black uppercase tracking-wider">
                <span className="text-[var(--muted)]">Wallet Recharge</span>
                <span className="text-amber-400">Instant UPI &amp; USDT</span>
              </div>
            </motion.div>

            {/* Bento 4 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.24 }}
              className="md:col-span-2 p-7 md:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-purple-500/30 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      Live Notifications
                    </span>
                  </div>
                  <h3 className="text-xl font-[900] tracking-tight uppercase mb-2">Instant Order Updates</h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed max-w-md">
                    Get instant notifications sent to your website or bot as soon as a top-up is completed.
                  </p>
                </div>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="group relative inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 flex-shrink-0 shadow-lg shadow-purple-500/20"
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

      {/* CTA */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-2xl border border-[var(--accent)]/25 overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(var(--accent-rgb),0.07) 0%, var(--background) 55%, rgba(var(--accent-rgb),0.04) 100%)"
            }}
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/50 to-transparent" />
            <div
              className="absolute -top-28 -left-28 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(var(--accent-rgb),0.12)" }}
            />
            <div
              className="absolute -bottom-28 -right-28 w-64 h-64 rounded-full blur-3xl pointer-events-none"
              style={{ background: "rgba(var(--accent-rgb),0.08)" }}
            />

            <div className="relative p-8 md:p-14 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
              <div className="space-y-4 max-w-xl">
                <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Start selling in 24 hours
                </div>
                <SectionLabel eyebrow="Ready to start?">
                  Start Your Game <span className="text-[var(--accent)]">Store</span> Today
                </SectionLabel>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  We build game top-up websites, APIs, and Telegram/WhatsApp bots for your business.
                </p>
              </div>

              <div className="flex flex-col gap-3 flex-shrink-0 w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="group relative inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest !text-white overflow-hidden transition-all active:scale-95 shadow-xl shadow-purple-500/25"
                  style={{
                    background: "linear-gradient(135deg, #a855f7 0%, #9333ea 50%, #7c3aed 100%)",
                    boxShadow: "0 0 0 1px rgba(168,85,247,0.5), 0 8px 32px rgba(168,85,247,0.4), inset 0 1px 0 rgba(255,255,255,0.25)",
                    color: "#ffffff"
                  }}
                >
                  <span className="relative z-10 !text-white font-black drop-shadow-sm">Contact Us</span>
                  <FiArrowRight size={15} className="relative z-10 !text-white group-hover:translate-x-1 transition-transform duration-200" />
                  <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{ background: "linear-gradient(135deg, #c084fc 0%, #a855f7 50%, #9333ea 100%)" }} />
                </Link>
                <Link
                  href="/services"
                  className="text-center text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors py-2"
                >
                  View All Services &#x2192;
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
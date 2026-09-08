"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiZap,
  FiKey,
  FiCheck,
  FiCpu,
  FiShield,
  FiSmartphone,
  FiTrendingUp,
} from "react-icons/fi";
import GameCardGrid from "../Games/GameCardGrid";
import APIDemoConsole from "./APIDemoConsole";
import HowItWorks from "./HowItWorks";
import IntegrationShowcase from "./IntegrationShowcase";
import HolographicController from "./HolographicController";
import LandingFAQ from "./LandingFAQ";

/* --- Priority games for top shelf --- */
const PRIORITY_SLUGS = [
  "pubg-mobile138",
  "genshin-impact265",
  "honor-of-kings57",
  "where-winds-meet280",
  "mobile-legends114",
  "wuthering-of-waves464",
  "free-fire128",
  "point-blank199",
];

const PARTNERS = [
  "MLBB Topup",
  "Scammers Official",
  "Yuji MLBB",
  "Topup Memo",
  "Vampenttic Games",
  "Tronics Official",
  "BlueBuff",
  "Happy Store",
  "Nexus Topup",
  "Apex Resellers",
  "Diamond Hub",
  "Meowji",
];

const STATS = [
  { value: "₹0", label: "Free Setup", color: "text-purple-500 dark:text-purple-400" },
  { value: "Free", label: "Instant API", color: "text-emerald-500 dark:text-emerald-400" },
  { value: "50+", label: "Top Games", color: "text-blue-500 dark:text-blue-400" },
  { value: "<1.2s", label: "Super Fast", color: "text-cyan-600 dark:text-cyan-400" },
  { value: "99.9%", label: "Always Online", color: "text-amber-500 dark:text-amber-400" },
  { value: "24/7", label: "Friendly Help", color: "text-pink-500 dark:text-pink-400" },
];

const GAME_CATEGORIES = [
  { id: "all", label: "All Games" },
  { id: "mlbb", label: "Mobile Legends" },
  { id: "ff", label: "Free Fire" },
  { id: "pubg", label: "PUBG Mobile" },
  { id: "rpg", label: "Genshin & RPG" },
];

/* --- Section header --- */
function SectionLabel({
  eyebrow,
  children,
  description,
  centered = false,
}: {
  eyebrow: string;
  children: React.ReactNode;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      <div
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-2.5 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
        {eyebrow}
      </div>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--foreground)] leading-tight">
        {children}
      </h2>
      {description && (
        <p className="text-xs sm:text-sm text-[var(--muted)] mt-2.5 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const [allGames, setAllGames] = useState<any[]>([]);
  const [displayedGames, setDisplayedGames] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/games");
        const json = await res.json();
        const all = json?.data?.games || [];
        setAllGames(all);

        const priority = PRIORITY_SLUGS.map((s) =>
          all.find((g: any) => g.gameSlug === s)
        ).filter(Boolean);
        setDisplayedGames(priority.length > 0 ? priority : all.slice(0, 8));
      } catch {
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleFilter = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === "all") {
      const priority = PRIORITY_SLUGS.map((s) =>
        allGames.find((g: any) => g.gameSlug === s)
      ).filter(Boolean);
      setDisplayedGames(priority.length > 0 ? priority : allGames.slice(0, 8));
      return;
    }

    const filtered = allGames.filter((g: any) => {
      const name = (g?.gameName || "").toLowerCase();
      const slug = (g?.gameSlug || "").toLowerCase();
      if (catId === "mlbb")
        return (
          name.includes("mobile legends") ||
          name.includes("mlbb") ||
          slug.includes("mobile-legends")
        );
      if (catId === "ff")
        return name.includes("free fire") || slug.includes("free-fire");
      if (catId === "pubg")
        return name.includes("pubg") || slug.includes("pubg");
      if (catId === "rpg")
        return (
          name.includes("genshin") ||
          name.includes("honkai") ||
          name.includes("wuthering") ||
          name.includes("winds")
        );
      return true;
    });
    setDisplayedGames(filtered.length > 0 ? filtered : allGames.slice(0, 8));
  };

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] min-h-screen font-sans transition-colors duration-300 selection:bg-[var(--accent)]/30 selection:text-[var(--accent)]">
      
      {/* ── HERO SECTION ── */}
      <section className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 md:pt-14 md:pb-20 overflow-hidden border-b border-[var(--border)]">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(var(--accent-rgb),0.08)_0%,transparent_60%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.04)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 grid lg:grid-cols-12 gap-8 items-center">
          
          {/* LEFT: Hero Copy */}
          <div className="lg:col-span-6 flex flex-col gap-4 order-1 min-w-0 w-full">
            
            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-md shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                Automatic Game Top-Up API • Instant Delivery
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.14] tracking-tight text-[var(--foreground)]">
                The Easy Way to Automate{" "}
                <span className="bg-gradient-to-r from-[var(--accent)] via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  Game Top-Ups
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
                Connect your website, store, Discord bot, or WhatsApp bot. Recharge Mobile Legends, Free Fire, PUBG, and 50+ games in under 1.2 seconds with live player name check.
              </p>
            </div>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:from-[var(--accent-hover)] hover:to-purple-500 transition-all shadow-md shadow-purple-500/25 active:scale-[0.98]"
              >
                <FiKey size={13} className="stroke-[2.5]" />
                <span>Get Free API Key</span>
                <FiArrowRight
                  size={13}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>

              <Link
                href="/games"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-xs text-[var(--foreground)] bg-[var(--card)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] transition-all active:scale-[0.98]"
              >
                <span>View Game Prices</span>
              </Link>

              <Link
                href="/api-docs.html"
                target="_blank"
                className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-xl font-medium text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-all"
              >
                <span>API Docs</span>
                <FiArrowUpRight size={13} />
              </Link>
            </div>

            {/* Compact Metric Ribbon */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-4 border-t border-[var(--border)]">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="p-2 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-center shadow-2xs"
                >
                  <div
                    className={`text-sm sm:text-base font-bold font-mono ${s.color}`}
                  >
                    {s.value}
                  </div>
                  <div className="text-[10px] text-[var(--muted)] font-medium tracking-tight mt-0.5 truncate">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT: Compact Interactive Code Console */}
          <div className="lg:col-span-6 order-2 w-full min-w-0 max-w-full">
            <APIDemoConsole />
          </div>

        </div>
      </section>

      {/* ── PARTNERS MARQUEE ── */}
      <section className="py-6 border-b border-[var(--border)] overflow-hidden relative bg-[var(--card)]/40">
        <div className="absolute inset-y-0 left-0 w-24 sm:w-36 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 sm:w-36 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--muted)] mb-3.5">
          Trusted by Top Game Stores &amp; Bot Owners Across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all cursor-default shadow-2xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              <span className="text-xs font-medium text-[var(--foreground)] whitespace-nowrap">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS IN 3 STEPS ── */}
      <HowItWorks />

      {/* ── GAME TOP-UP CATALOG ── */}
      <section className="py-14 sm:py-20 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
            <SectionLabel
              eyebrow="Supported Games"
              description="Top up any game instantly with live player name and region check."
            >
              50+ Games Ready for Instant Top-Up
            </SectionLabel>

            {/* Category Filter Pills */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {GAME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? "bg-[var(--accent)] text-white font-semibold shadow-xs"
                      : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <Link
                href="/games"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--card)] border border-[var(--border)] text-[var(--accent)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/10 transition-all whitespace-nowrap"
              >
                All 50+ Games <FiArrowRight size={11} />
              </Link>
            </div>
          </div>

          {/* Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-2 min-[440px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-2xl bg-[var(--card)] animate-pulse border border-[var(--border)]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 min-[440px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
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

      {/* ── KEY FEATURES / BENTO ── */}
      <section className="py-14 sm:py-20 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <SectionLabel
              eyebrow="Why BlueBuff"
              description="Everything you need to run an automated top-up store or reseller business."
            >
              Built to Make Selling Easy &amp; Fast
            </SectionLabel>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              Read the API Guide <FiArrowUpRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Bento 1: Auto Delivery */}
            <div className="md:col-span-2 p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-5 group relative overflow-hidden shadow-xs">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)]/5 rounded-full blur-3xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      Super Fast
                    </span>
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live 24/7
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                    <FiZap size={16} />
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] mb-1.5">
                  Automated Delivery in 1.2 Seconds
                </h3>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
                  Connect your store or bot once. As soon as a customer orders, diamonds and passes are sent straight to their game account instantly.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[var(--border)]">
                {[
                  {
                    val: "1.18s",
                    label: "Average Speed",
                    color: "text-[var(--accent)]",
                  },
                  {
                    val: "99.99%",
                    label: "Success Rate",
                    color: "text-emerald-500 dark:text-emerald-400",
                  },
                  {
                    val: "50+",
                    label: "Games Ready",
                    color: "text-purple-500 dark:text-purple-400",
                  },
                ].map((m) => (
                  <div key={m.label}>
                    <div
                      className={`text-base sm:text-xl font-bold font-mono ${m.color}`}
                    >
                      {m.val}
                    </div>
                    <div className="text-[11px] text-[var(--muted)] mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2: Player ID Check */}
            <div className="p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between gap-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    Zero Mistakes
                  </span>
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    <FiCheck size={16} />
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] mb-1.5">
                  Live Player Name Check
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Check the player's in-game nickname and region before recharging, so you never send to the wrong game account.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-[11px] text-emerald-400 space-y-0.5">
                <div className="text-neutral-400">POST /api/service/validate</div>
                <div className="text-emerald-300">
                  ✔ Player: "MythicGlory_99" (Asia)
                </div>
              </div>
            </div>

            {/* Bento 3: Reseller Tier Discounts */}
            <div className="p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between gap-5 shadow-xs">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    Reseller Savings
                  </span>
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    <FiCpu size={16} />
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] mb-1.5">
                  Extra Discounts for Resellers
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Get up to 5% extra discount as your sales increase. Add money easily with automated UPI QR or crypto USDT.
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs font-semibold">
                <span className="text-[var(--muted)]">Instant Wallet Balance</span>
                <span className="text-amber-500 dark:text-amber-400">UPI &amp; USDT Instant</span>
              </div>
            </div>

            {/* Bento 4: Live Notifications & Webhooks */}
            <div className="md:col-span-2 p-6 sm:p-7 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-purple-500/30 transition-all shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/20">
                      Live Updates
                    </span>
                    <span className="text-xs font-mono text-[var(--muted)]">
                      order.completed
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] mb-1.5">
                    Live Webhooks &amp; Order Alerts
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-lg">
                    Receive instant real-time webhook updates on your server or bot the moment diamonds are credited.
                  </p>
                </div>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-purple-600 hover:bg-purple-500 transition-all shadow-md shadow-purple-600/25 shrink-0"
                >
                  <FiKey size={13} />
                  <span>Get API Keys</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTEGRATION SHOWCASE / CODE EXAMPLES ── */}
      <IntegrationShowcase />

      {/* ── HOLOGRAPHIC ECOSYSTEM CONTROLLER ── */}
      <section className="py-14 sm:py-20 border-b border-[var(--border)] bg-[var(--card)]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <SectionLabel
            eyebrow="All-In-One Platform"
            description="See how BlueBuff connects game servers, player validation, instant payments, and automatic delivery in one place."
            centered
          >
            How Everything Connects
          </SectionLabel>

          <div className="mt-10">
            <HolographicController />
          </div>
        </div>
      </section>

      {/* ── DEVELOPER FAQ ── */}
      <LandingFAQ />

      {/* ── BOTTOM COMPACT CTA ── */}
      <section className="py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="relative rounded-3xl border border-[var(--accent)]/30 bg-gradient-to-r from-[var(--card)] via-[var(--card)] to-[var(--accent)]/10 p-7 sm:p-10 overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-72 h-72 bg-[var(--accent)]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Free API Access • No Setup Fees
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--foreground)] tracking-tight">
                  Start Automating Your Top-Ups Today
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  Get your free API key in 30 seconds and start topping up diamonds, passes, and game points automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:from-[var(--accent-hover)] hover:to-purple-500 transition-all shadow-md shadow-purple-500/25 active:scale-[0.98] w-full sm:w-auto"
                >
                  <FiKey size={13} className="stroke-[2.5]" />
                  <span>Get Free API Key</span>
                  <FiArrowRight size={13} />
                </Link>
                <Link
                  href="/api-docs.html"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl font-semibold text-xs text-[var(--foreground)] bg-[var(--card)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] transition-all w-full sm:w-auto"
                >
                  <span>API Docs</span>
                  <FiArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
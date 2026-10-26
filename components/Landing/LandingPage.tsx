"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiZap,
  FiKey,
  FiCheck,
  FiCpu,
  FiInfo,
} from "react-icons/fi";
import GameCardGrid from "../Games/GameCardGrid";
import APIDemoConsole from "./APIDemoConsole";
import HowItWorks from "./HowItWorks";
import IntegrationShowcase from "./IntegrationShowcase";
import HolographicController from "./HolographicController";
import LandingFAQ from "./LandingFAQ";

/* --- Priority MLBB India Special slugs --- */
const MLBB_SPECIAL_SLUGS = [
  "mobile-legends114",
  "mlbb-double332",
  "weeklymonthly-bundle646",
];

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
  "mlbbTopup.in",
  "Scammers Official",
  "Yuji MLBB",
  "Topup Memo",
  "Vampenttic Games",
  "Tronics Official",
  "BlueBuff",
  "Happy Store",
  "Avento Games",
  "topupbd",
  "Diamond Hub",
  "Meowji official",
];

const STATS = [
  { value: "<1.2s", label: "Average Delivery" },
  { value: "99.99%", label: "Uptime SLA" },
  { value: "50+", label: "Supported Games" },
  { value: "₹0", label: "Setup / Hidden Fees" },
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
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[11px] font-semibold uppercase tracking-wider mb-2 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
        {eyebrow}
      </div>
      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[var(--foreground)] leading-snug">
        {children}
      </h2>
      {description && (
        <p className="text-xs sm:text-sm text-[var(--muted)] mt-1.5 leading-relaxed">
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

  // Push out-of-stock games below in-stock games
  const sortByAvailability = (gamesList: any[]) => {
    const inStock: any[] = [];
    const outOfStock: any[] = [];
    for (const g of gamesList) {
      if (g.gameAvailablity === false) {
        outOfStock.push(g);
      } else {
        inStock.push(g);
      }
    }
    return [...inStock, ...outOfStock];
  };

  const mlbbSpecialGames = useMemo(() => {
    const list = MLBB_SPECIAL_SLUGS.map((slug) =>
      allGames.find((g: any) => g.gameSlug === slug)
    ).filter(Boolean);
    return sortByAvailability(list);
  }, [allGames]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/games", { cache: "no-store" });
        const json = await res.json();
        const all = json?.data?.games || [];
        setAllGames(all);

        const priority = PRIORITY_SLUGS.map((s) =>
          all.find((g: any) => g.gameSlug === s)
        ).filter(Boolean);
        const remainder = all.filter(
          (g: any) => !priority.some((p: any) => p.gameSlug === g.gameSlug)
        );
        const sorted = sortByAvailability([...priority, ...remainder]);
        setDisplayedGames(sorted.slice(0, 12));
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
      const remainder = allGames.filter(
        (g: any) => !priority.some((p: any) => p.gameSlug === g.gameSlug)
      );
      const sorted = sortByAvailability([...priority, ...remainder]);
      setDisplayedGames(sorted.slice(0, 12));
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
    setDisplayedGames(sortByAvailability(filtered).slice(0, 12));
  };

  return (
    <div className="bg-[var(--background)] text-[var(--foreground)] min-h-screen font-sans transition-colors duration-300">
      
      {/* ── HERO SECTION ── */}
      <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-24 overflow-hidden border-b border-[var(--border)]">
        {/* Dynamic ambient backdrop lighting */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[var(--accent)]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:28px_28px] opacity-20 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* LEFT: Hero Copy */}
          <div className="lg:col-span-6 flex flex-col gap-6 order-1 min-w-0 w-full">
            
            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2.5 self-start px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-md text-xs text-[var(--muted)] font-medium shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[var(--foreground)] font-semibold">Instant Top-Up API</span>
              <span className="text-[var(--muted)]/40">•</span>
              <span className="text-[11px] font-mono text-[var(--accent)] font-semibold">50+ Games</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-[var(--foreground)] leading-[1.08]">
                Automate Game Top-Ups{" "}
                <span className="bg-gradient-to-r from-[var(--accent)] via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                  in Under 1.2s
                </span>
              </h1>
              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-lg font-normal">
                Direct server fulfillment, live player ID verification, and instant UPI &amp; USDT auto-deposits with 99.9% uptime.
              </p>
            </div>

            {/* Quick CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group relative inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 shadow-lg shadow-[var(--accent)]/25 active:scale-[0.98] transition-all overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <FiKey size={14} className="relative z-10" />
                <span className="relative z-10">Get Free API Key</span>
                <FiArrowRight size={14} className="relative z-10 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/games"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl font-semibold text-xs text-[var(--foreground)] bg-[var(--card)]/70 hover:bg-[var(--card)] hover:border-[var(--accent)]/50 border border-[var(--border)] active:scale-[0.98] backdrop-blur-md transition-all shadow-xs"
              >
                <span>View Game Prices</span>
              </Link>

              <Link
                href="/api-docs.html"
                target="_blank"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl font-semibold text-xs text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all"
              >
                <span>API Docs</span>
                <FiArrowUpRight size={14} />
              </Link>
            </div>

            {/* Clean Premium Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-6 mt-2 border-t border-[var(--border)]/70">
              {STATS.map((s) => (
                <div key={s.label} className="p-3 rounded-xl border border-[var(--border)]/60 bg-[var(--card)]/40 backdrop-blur-sm flex flex-col">
                  <div className="text-xl sm:text-2xl font-black font-mono tracking-tight text-[var(--foreground)]">
                    {s.value}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] font-medium mt-0.5">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT: API Demo Console */}
          <div className="lg:col-span-6 order-2 w-full min-w-0 max-w-full">
            <APIDemoConsole />
          </div>

        </div>
      </section>

      {/* ── PARTNERS MARQUEE ── */}
      <section className="py-4 border-b border-[var(--border)] overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-20 sm:w-32 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 sm:w-32 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--muted)]/70 mb-2.5">
          Powering 500+ Game Stores, Discord Bots &amp; WhatsApp Shops
        </p>
        <div className="animate-marquee flex gap-2.5 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--card)] border border-[var(--border)] cursor-default"
            >
              <span className="w-1 h-1 rounded-full bg-[var(--accent)]/60" />
              <span className="text-[11px] font-medium text-[var(--muted)] whitespace-nowrap">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS IN 3 STEPS ── */}
      <HowItWorks />

      {/* ── MLBB INDIA SPECIAL ── */}
      {mlbbSpecialGames.length > 0 && (
        <section className="py-8 sm:py-12 border-b border-[var(--border)] bg-[var(--card)]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Featured Exclusive
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[var(--foreground)]">
                  MLBB India Special
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)] mt-1 max-w-xl">
                  Direct top-ups, double diamonds, and weekly passes with instant player ID verification.
                </p>
              </div>
              <Link
                href="/games"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap self-start sm:self-end"
              >
                <span>View Full Catalog</span>
                <FiArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {mlbbSpecialGames.map((game, i) => (
                <GameCardGrid
                  key={game?.gameSlug || i}
                  game={game}
                  isOutOfStock={() => false}
                  index={i}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── GAME TOP-UP CATALOG ── */}
      <section className="py-10 sm:py-16 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5 sm:mb-7">
            <SectionLabel
              eyebrow="Supported Games"
              description="Direct API top-ups with live player nickname validation across all regions."
            >
              50+ Global Games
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
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? "bg-[var(--accent)] text-white font-medium"
                      : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <Link
                href="/games"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[var(--card)] border border-[var(--border)] text-[var(--accent)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/10 transition-all whitespace-nowrap"
              >
                <span>All Games</span>
                <FiArrowRight size={11} />
              </Link>
            </div>
          </div>

          {/* Cards Grid: 3 columns on mobile for compact, app-like browsing */}
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl bg-[var(--card)] animate-pulse border border-[var(--border)]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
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
      <section className="py-10 sm:py-14 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 sm:mb-8">
            <SectionLabel
              eyebrow="Platform Features"
              description="High-throughput infrastructure built for reseller margins and automation."
            >
              Engineered for Volume &amp; Speed
            </SectionLabel>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
            >
              API Reference <FiArrowUpRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Bento 1: Auto Delivery */}
            <div className="md:col-span-2 p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-3.5 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--accent)]/5 rounded-full blur-2xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      Sub-Second
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live 24/7
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                    <FiZap size={14} />
                  </div>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] mb-1">
                  Direct Game-Server Fulfillment
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-xl">
                  Orders dispatch straight to game clusters in 1.18s. Zero manual processing, zero queue delays.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[var(--border)]">
                {[
                  {
                    val: "1.18s",
                    label: "Average Speed",
                  },
                  {
                    val: "99.99%",
                    label: "Success Rate",
                  },
                  {
                    val: "50+",
                    label: "Games Ready",
                  },
                ].map((m) => (
                  <div key={m.label}>
                    <div className="text-sm sm:text-base font-bold font-mono text-[var(--foreground)]">
                      {m.val}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2: Player ID Check */}
            <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    Pre-Check
                  </span>
                  <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    <FiCheck size={14} />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[var(--foreground)] mb-1">
                  Live Nickname Validation
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Verify player ID and server in 320ms before charging. Eliminates wrong account disputes.
                </p>
              </div>

              <div className="p-2 rounded-lg bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-[10.5px] text-emerald-400 space-y-0.5">
                <div className="text-neutral-400">POST /api/service/validate</div>
                <div className="text-emerald-300">
                  ✔ Player: &quot;MythicGlory_99&quot; (Asia)
                </div>
              </div>
            </div>

            {/* Bento 3: Reseller Tier Discounts */}
            <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    Reseller Margins
                  </span>
                  <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    <FiCpu size={14} />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[var(--foreground)] mb-1">
                  Tier Discounts &amp; Fast Deposits
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Up to 5% volume margins. Instant auto-credited deposits via UPI QR and USDT (TRC-20).
                </p>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border)] text-[11px] font-semibold">
                <span className="text-[var(--muted)]">Instant Deposits</span>
                <span className="text-amber-500 dark:text-amber-400">UPI QR &amp; USDT Instant</span>
              </div>
            </div>

            {/* Bento 4: Live Notifications & Webhooks */}
            <div className="md:col-span-2 p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-purple-500/30 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/20">
                      Real-Time
                    </span>
                    <span className="text-[11px] font-mono text-[var(--muted)]">
                      order.completed • order.failed
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--foreground)] mb-1">
                    Webhooks &amp; Event Callbacks
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed max-w-lg">
                    Real-time notifications sent to your Discord bot, WhatsApp bot, or backend the millisecond orders complete.
                  </p>
                </div>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl font-semibold text-xs text-white bg-purple-600 hover:bg-purple-500 transition-all shrink-0"
                >
                  <FiKey size={13} />
                  <span>Get API Key</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTEGRATION SHOWCASE / CODE EXAMPLES ── */}
      <IntegrationShowcase />

      {/* ── HOLOGRAPHIC ECOSYSTEM CONTROLLER ── */}
      <section className="py-10 sm:py-16 border-b border-[var(--border)] bg-[var(--card)]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <SectionLabel
            eyebrow="Architecture"
            description="Unified gateway for live player validation, instant wallet settlement, and automated game server dispatch."
            centered
          >
            All Systems in One Gateway
          </SectionLabel>

          <div className="mt-8">
            <HolographicController />
          </div>
        </div>
      </section>

      {/* ── DEVELOPER FAQ ── */}
      <LandingFAQ />

      {/* ── BOTTOM COMPACT CTA ── */}
      <section className="py-2 sm:py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-4 sm:p-5 md:px-6 md:py-5 overflow-hidden hover:border-[var(--accent)]/30 transition-all shadow-sm">
            {/* Subtle ambient light */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)]/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-[10px] font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  Free API Access • Instant Activation
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                  Start Automating Game Top-Ups
                </h2>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Generate your API key in seconds. Zero monthly fee, direct game access, and instant wallet funding.
                </p>

                {/* Info Component */}
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[var(--muted)]">
                  <FiInfo size={13} className="text-[var(--accent)] shrink-0" />
                  <span>Instant sandbox test environment available upon account signup.</span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto shrink-0">
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[var(--accent)] hover:opacity-90 active:scale-[0.98] transition-all w-full sm:w-auto shadow-md shadow-[var(--accent)]/20"
                >
                  <FiKey size={13} />
                  <span>Get Free API Key</span>
                  <FiArrowRight size={13} />
                </Link>
                <Link
                  href="/api-docs.html"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl font-bold text-xs uppercase tracking-wider text-[var(--foreground)] bg-[var(--background)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] transition-all w-full sm:w-auto"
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
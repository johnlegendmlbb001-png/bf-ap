"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiZap,
  FiKey,
  FiCheck,
  FiCpu,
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
  { value: "₹0", label: "Setup Cost", color: "text-purple-500 dark:text-purple-400" },
  { value: "Free", label: "API Access", color: "text-emerald-500 dark:text-emerald-400" },
  { value: "50+", label: "Supported Games", color: "text-blue-500 dark:text-blue-400" },
  { value: "<1.2s", label: "Avg Delivery", color: "text-cyan-600 dark:text-cyan-400" },
  { value: "99.9%", label: "System Uptime", color: "text-amber-500 dark:text-amber-400" },
  { value: "24/7", label: "Dev Support", color: "text-pink-500 dark:text-pink-400" },
];

const GAME_CATEGORIES = [
  { id: "all", label: "All Games" },
  { id: "mlbb", label: "Mobile Legends" },
  { id: "ff", label: "Free Fire" },
  { id: "pubg", label: "PUBG Mobile" },
  { id: "rpg", label: "Gacha & RPG" },
];

/* --- shared section header --- */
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
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/20 text-[var(--accent)] text-xs font-semibold uppercase tracking-wider mb-3 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
        {eyebrow}
      </div>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[var(--foreground)] leading-tight">
        {children}
      </h2>
      {description && (
        <p className="text-sm text-[var(--muted)] mt-3 leading-relaxed">
          {description}
        </p>
      )}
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
        const res = await fetch("/api/games");
        const json = await res.json();
        const all = json?.data?.games || [];
        setAllGames(all);

        // Default priority list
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
      <section className="relative pt-6 pb-12 sm:pt-10 sm:pb-16 md:pt-12 md:pb-20 overflow-hidden border-b border-[var(--border)]">
        {/* Subtle Ambient Mesh Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,0.04)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="absolute top-0 right-1/4 w-[450px] h-[450px] bg-[var(--accent)]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 grid lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5 order-1 min-w-0 w-full">
            {/* Live Status Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-xl">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-300 tracking-wide">
                Fast &amp; Automated Game Top-Up API
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.12] tracking-tight text-[var(--foreground)]">
                Automated Game Top-Up{" "}
                <span className="bg-gradient-to-r from-[var(--accent)] via-purple-500 to-pink-500 bg-clip-text text-transparent">
                  For Stores &amp; Resellers
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed max-w-xl">
                Connect your store, bot, or app to top up Mobile Legends, Free
                Fire, PUBG, and 50+ games in under 1.2 seconds. Free instant setup,
                live player ID verification, and automated order fulfillment.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {/* Primary CTA */}
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-xs tracking-wide text-white bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:from-[var(--accent-hover)] hover:to-purple-500 transition-all shadow-lg shadow-purple-500/25 active:scale-[0.98]"
              >
                <FiKey size={14} className="stroke-[2.5]" />
                <span>Get API Keys</span>
                <FiArrowRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>

              {/* Secondary CTA */}
              <Link
                href="/games"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-xs tracking-wide text-[var(--foreground)] bg-[var(--card)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] transition-all active:scale-[0.98]"
              >
                <span>View Prices &amp; Catalog</span>
              </Link>

              {/* Docs Link */}
              <Link
                href="/api-docs.html"
                target="_blank"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl font-medium text-xs text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-all"
              >
                <span>API Docs</span>
                <FiArrowUpRight size={13} />
              </Link>
            </div>

            {/* Metrics Ribbon */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-6 border-t border-[var(--border)]">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="p-2.5 rounded-xl bg-[var(--card)] border border-[var(--border)] flex flex-col justify-center shadow-xs"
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

          {/* RIGHT COLUMN: Interactive Code Console */}
          <div className="lg:col-span-6 order-2 w-full min-w-0 max-w-full">
            <APIDemoConsole />
          </div>
        </div>
      </section>

      {/* ── PARTNERS MARQUEE ── */}
      <section className="py-7 border-b border-[var(--border)] overflow-hidden relative bg-[var(--card)]/40">
        <div className="absolute inset-y-0 left-0 w-24 sm:w-36 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 sm:w-36 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-[var(--muted)] mb-4">
          Powering Game Stores &amp; Reseller Platforms Across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all cursor-default shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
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
      <section className="py-16 sm:py-24 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <SectionLabel
              eyebrow="Supported Games"
              description="Direct game top-ups with live player region check and zero delay."
            >
              Instant Top-Up Catalog
            </SectionLabel>

            {/* Category Filter Pills */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {GAME_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? "bg-[var(--accent)] text-white font-semibold shadow-md shadow-purple-500/20"
                      : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <Link
                href="/games"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--card)] border border-[var(--border)] text-[var(--accent)] hover:border-[var(--accent)]/40 hover:bg-[var(--accent)]/10 transition-all whitespace-nowrap"
              >
                All 50+ Games <FiArrowRight size={12} />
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

      {/* ── API CAPABILITIES BENTO GRID ── */}
      <section className="py-16 sm:py-24 border-b border-[var(--border)] relative overflow-hidden bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <SectionLabel
              eyebrow="Key Features"
              description="Engineered for high-volume resellers, game stores, and automated bots."
            >
              Enterprise Infrastructure For Game Stores
            </SectionLabel>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline transition-colors whitespace-nowrap"
            >
              View API Documentation <FiArrowUpRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Bento 1: Auto Delivery */}
            <div className="md:col-span-2 p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between gap-6 group relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)]/5 rounded-full blur-3xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                      High Speed Delivery
                    </span>
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live 24/7 Engine
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                    <FiZap size={18} />
                  </div>
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] mb-2">
                  Sub-Second Automated Delivery
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed max-w-xl">
                  Connect your store, website, or bot once. Top up diamonds,
                  passes, and game currencies directly to your customers with
                  instant confirmation.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border)]">
                {[
                  {
                    val: "1.18s",
                    label: "Average Delivery",
                    color: "text-[var(--accent)]",
                  },
                  {
                    val: "99.99%",
                    label: "Success Rate",
                    color: "text-emerald-500 dark:text-emerald-400",
                  },
                  {
                    val: "50+",
                    label: "Supported Games",
                    color: "text-purple-500 dark:text-purple-400",
                  },
                ].map((m) => (
                  <div key={m.label}>
                    <div
                      className={`text-lg sm:text-2xl font-bold font-mono ${m.color}`}
                    >
                      {m.val}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 2: Player ID Check */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-blue-500/30 transition-all flex flex-col justify-between gap-6 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    Validation API
                  </span>
                  <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400 border border-blue-500/20">
                    <FiCheck size={18} />
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] mb-2">
                  Live Player ID &amp; Region Check
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Verify the player's in-game nickname and server region before
                  charging or dispatching, eliminating wrong recharges.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/80 dark:bg-black/60 border border-white/10 font-mono text-xs text-emerald-400 space-y-1">
                <div className="text-neutral-400">POST /api/service/validate</div>
                <div className="text-emerald-300">
                  ✔ Player: "MythicGlory_99" (Asia)
                </div>
              </div>
            </div>

            {/* Bento 3: Reseller Tier Discounts */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/30 transition-all flex flex-col justify-between gap-6 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    Reseller Tiering
                  </span>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20">
                    <FiCpu size={18} />
                  </div>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[var(--foreground)] mb-2">
                  Tiered Wholesale Pricing
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Unlock up to 5% extra discount as your volume grows. Add funds
                  instantly with automated UPI QR or crypto USDT.
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[var(--border)] text-xs font-semibold">
                <span className="text-[var(--muted)]">Instant Wallet Balance</span>
                <span className="text-amber-500 dark:text-amber-400">UPI &amp; USDT Instant Credit</span>
              </div>
            </div>

            {/* Bento 4: Live Notifications & Webhooks */}
            <div className="md:col-span-2 p-6 sm:p-8 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-purple-500/30 transition-all shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-500 dark:text-purple-400 border border-purple-500/20">
                      Real-time Webhooks
                    </span>
                    <span className="text-xs font-mono text-[var(--muted)]">
                      event: order.completed
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[var(--foreground)] mb-2">
                    Instant Webhook Notifications
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed max-w-lg">
                    Receive asynchronous order lifecycle notifications on your
                    server or Discord/WhatsApp bots the millisecond items are
                    credited.
                  </p>
                </div>
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-xs tracking-wide text-white bg-purple-600 hover:bg-purple-500 transition-all shadow-lg shadow-purple-600/25 shrink-0"
                >
                  <FiKey size={14} />
                  <span>Get API Keys</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTEGRATION SHOWCASE / SDK PLAYGROUND ── */}
      <IntegrationShowcase />

      {/* ── HOLOGRAPHIC ECOSYSTEM CONTROLLER ── */}
      <section className="py-16 sm:py-24 border-b border-[var(--border)] bg-[var(--card)]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <SectionLabel
            eyebrow="Platform Architecture"
            description="Explore how BlueBuff seamlessly unifies game servers, player validation, instant payments, and automated dispatch."
            centered
          >
            Connected Gaming Ecosystem
          </SectionLabel>

          <div className="mt-12">
            <HolographicController />
          </div>
        </div>
      </section>

      {/* ── DEVELOPER FAQ ── */}
      <LandingFAQ />

      {/* ── BOTTOM COMPACT CTA ── */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10">
          <div className="relative rounded-3xl border border-[var(--accent)]/30 bg-gradient-to-r from-[var(--card)] via-[var(--card)] to-[var(--accent)]/10 p-8 sm:p-12 overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--accent)]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Instant Free Access • No Hidden Fees
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[var(--foreground)] tracking-tight">
                  Ready to automate your game top-ups?
                </h2>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Generate your free production API key in seconds and start
                  delivering diamonds, credits, and passes automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-xs tracking-wide text-white bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:from-[var(--accent-hover)] hover:to-purple-500 transition-all shadow-lg shadow-purple-500/25 active:scale-[0.98] w-full sm:w-auto"
                >
                  <FiKey size={14} className="stroke-[2.5]" />
                  <span>Get Free API Key</span>
                  <FiArrowRight size={14} />
                </Link>
                <Link
                  href="/api-docs.html"
                  target="_blank"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-xs tracking-wide text-[var(--foreground)] bg-[var(--card)] hover:bg-[var(--foreground)]/5 border border-[var(--border)] transition-all w-full sm:w-auto"
                >
                  <span>API Documentation</span>
                  <FiArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
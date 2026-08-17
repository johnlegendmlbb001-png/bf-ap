"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FiArrowRight, FiShield, FiCpu, FiCode,
  FiCheck, FiTrendingUp, FiArrowUpRight, FiMessageCircle, FiSend,
  FiLayers, FiZap, FiGlobe, FiShare2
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
  { value: "₹0",      label: "Setup Cost" },
  { value: "Free",    label: "API Access" },
  { value: "10+",     label: "Clients" },
  { value: "99.9%",   label: "Uptime" },
  { value: "24/7",    label: "Support" },
];

const PRODUCTS = [
  {
    id: "topup-web",
    num: "01",
    name: "mlbbtopup.in",
    tagline: "The best website for game top-ups",
    desc: "A fast, automatic top-up website ready for any game. Set up in minutes, looks like your brand.",
    icon: FiLayers,
    features: ["Player ID check", "Auto wallet", "Admin dashboard", "Multi-game"],
    link: "https://mlbbtopup.in",
    accent: "#7c3aed",
    isNew: false,
  },
  {
    id: "payment-gateway",
    num: "02",
    name: "xyzpay.site",
    tagline: "Fast & safe payments for your store",
    desc: "Accept UPI, cards & more from your customers. Money lands fast, every time.",
    icon: FiZap,
    features: ["UPI & cards", "High success rate", "24/7 monitoring", "Easy integration"],
    link: "https://xyzpay.site",
    accent: "#4f46e5",
    isNew: false,
  },
  {
    id: "games-bluebuff",
    num: "03",
    name: "games.bluebuff.in",
    tagline: "Your ultimate gaming destination",
    desc: "Wide range of games & top-ups, seamlessly integrated. Play, connect, and enjoy.",
    icon: FiGlobe,
    features: ["Instant delivery", "Exclusive rewards", "Safe transactions", "24/7 support"],
    link: "https://games.bluebuff.in",
    accent: "#059669",
    isNew: false,
  },
  {
    id: "web-bluebuff",
    num: "04",
    name: "Web.BlueBuff.in",
    tagline: "Link in bio & website builder",
    desc: "Build a beautiful link-in-bio page or mini website in minutes. No code required.",
    icon: FiShare2,
    features: ["Drag & drop", "Custom domain", "Click analytics", "Mobile-first"],
    link: "https://web.bluebuff.in",
    accent: "#db2777",
    isNew: true,
  },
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

      {/* ── fixed ambient glows removed ── */}

      {/* ═══════ HERO ═══════ */}
      <section
        className="relative pt-6 pb-16 md:pt-10 md:pb-20 flex flex-col justify-center overflow-hidden border-b border-[var(--border)]"
      >
        {/* ── 3D DECORATIVE BACKGROUND ── */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">

          {/* Perspective grid floor */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[55%]"
            style={{
              backgroundImage: `linear-gradient(var(--accent) 1px, transparent 1px), linear-gradient(90deg, var(--accent) 1px, transparent 1px)`,
              backgroundSize: "60px 60px",
              opacity: 0.04,
              transform: "perspective(600px) rotateX(55deg)",
              transformOrigin: "bottom center",
              maskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)" }}
          />

          {/* Large outer glow ring — top right */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[15%] -right-[10%] w-[55vw] h-[55vw] max-w-[650px] max-h-[650px]"
            style={{ border: "1px solid rgba(var(--accent-rgb), 0.12)", borderRadius: "50%" }}
          >
            {/* dot on ring */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[var(--accent)]"
              
            />
          </motion.div>

          {/* Inner ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[5%] right-[2%] w-[38vw] h-[38vw] max-w-[450px] max-h-[450px]"
            style={{ border: "1px dashed rgba(var(--accent-rgb), 0.08)", borderRadius: "50%" }}
          >
            <div
              className="absolute bottom-0 right-[20%] translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--accent)]/50"
            />
          </motion.div>

          {/* Floating wireframe cube — right side */}
          <motion.div
            animate={{ y: [-12, 12, -12], rotateZ: [0, 5, 0, -5, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[18%] right-[18%] hidden md:block"
            style={{ width: 90, height: 90, perspective: 400 }}
          >
            <div
              style={{
                width: "100%", height: "100%",
                border: "1px solid rgba(var(--accent-rgb),0.25)",
                transform: "rotateX(30deg) rotateY(45deg)",
                position: "relative" }}
            >
              {/* inner face */}
              <div style={{
                position: "absolute", inset: 12,
                border: "1px solid rgba(var(--accent-rgb),0.12)" }} />
            </div>
          </motion.div>

          {/* Small diamond top-left */}
          <motion.div
            animate={{ y: [-8, 8, -8], rotate: [0, 45, 90, 135, 180] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[30%] left-[6%] hidden md:block"
          >
            <div style={{
              width: 28, height: 28,
              border: "1px solid rgba(var(--accent-rgb),0.2)",
              transform: "rotate(45deg)" }} />
          </motion.div>

          {/* Wireframe Sphere (Intersecting rings) */}
          <motion.div
            animate={{ rotateX: [0, 360], rotateY: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[60%] left-[12%] hidden md:block"
            style={{ width: 80, height: 80, transformStyle: "preserve-3d" }}
          >
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(var(--accent-rgb),0.15)", borderRadius: "50%", transform: "rotateY(0deg)" }} />
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(var(--accent-rgb),0.15)", borderRadius: "50%", transform: "rotateY(60deg)" }} />
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(var(--accent-rgb),0.15)", borderRadius: "50%", transform: "rotateY(120deg)" }} />
            <div style={{ position: "absolute", inset: 0, border: "1px solid rgba(var(--accent-rgb),0.15)", borderRadius: "50%", transform: "rotateX(90deg)" }} />
          </motion.div>



          {/* Tiny orb cluster */}
          {[["14%","55%","0.5"],["22%","40%","0.3"],["12%","65%","0.4"]].map(([t,l,o],i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.4, 1], opacity: [Number(o)*0.6, Number(o), Number(o)*0.6] }}
              transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.8 }}
              className="absolute w-1.5 h-1.5 rounded-full bg-[var(--accent)] hidden md:block"
              style={{ top: t, left: l, opacity: Number(o) }}
            />
          ))}


        </div>

        {/* thin top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/40 to-transparent z-10" />

        {/* content grid */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10 pt-2 pb-8 md:pt-4 md:pb-10 grid md:grid-cols-2 gap-8 md:gap-12 items-center min-w-0 max-w-full overflow-hidden">

          {/* ── LEFT: text ── */}
          <div className="flex flex-col gap-4 md:gap-7 order-1 md:order-1 min-w-0 max-w-full overflow-hidden">

            {/* eyebrow */}
            <div className="flex items-center gap-3">
              <div className="w-6 sm:w-8 h-[2px] bg-[var(--accent)]" />
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.25em] sm:tracking-[0.35em] text-[var(--accent)]">
                Automated Game Top-Up API
              </span>
            </div>

            {/* headline */}
            <h1 className="text-xl sm:text-3xl md:text-5xl font-[1000] leading-tight tracking-[-0.03em] uppercase italic text-[var(--foreground)] mb-1 md:mb-3 mt-1 md:mt-0 break-words max-w-full">
              AUTOMATED GAME TOP-UP
              <br />
              <span className="text-[var(--accent)]">FOR STORES &amp; RESELLERS</span>
            </h1>
            <h2 className="text-sm sm:text-xl md:text-2xl font-bold leading-snug tracking-tight text-[var(--foreground)]/90">
              Instant Recharge Delivery. Free API Access.
            </h2>

            {/* sub */}
            <p className="text-xs sm:text-sm md:text-base text-[var(--muted)] leading-relaxed max-w-md">
              Connect your gaming website, app, or bot to our automated API. Instant recharge delivery for Mobile Legends, Free Fire, PUBG, and 50+ games with 24/7 reliability.
            </p>

            {/* CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 mt-3 md:mt-6 w-full max-w-full">
              <Link
                href="/dashboard/digital-gametopup/api-keys"
                className="group flex items-center justify-center gap-2 px-4 py-3 sm:py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 active:scale-95 transition-all shadow-lg shadow-purple-600/30 text-center w-full"
              >
                <span style={{ color: "#ffffff" }} className="text-white font-[1000] uppercase tracking-wider text-xs sm:text-sm italic">GET API KEYS</span>
                <FiArrowRight size={15} className="text-white group-hover:translate-x-1 transition-transform flex-shrink-0" />
              </Link>

              <Link
                href="/api-docs.html"
                target="_blank"
                className="group flex items-center justify-center gap-2 px-4 py-3 sm:py-3.5 rounded-xl border-2 border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)] active:scale-95 transition-all shadow-md text-center w-full"
              >
                <span style={{ color: "var(--foreground)" }} className="font-[1000] uppercase tracking-wider text-xs sm:text-sm italic group-hover:text-[var(--accent)]">API DOCS</span>
                <FiArrowUpRight size={15} className="text-[var(--foreground)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0" />
              </Link>

              <Link
                href="/games"
                className="group flex items-center justify-center gap-2 px-4 py-3 sm:py-3.5 rounded-xl border-2 border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)] active:scale-95 transition-all shadow-md text-center w-full"
              >
                <span style={{ color: "var(--foreground)" }} className="font-[1000] uppercase tracking-wider text-xs sm:text-sm italic group-hover:text-[var(--accent)]">TOPUP RATES</span>
                <FiArrowRight size={15} className="text-[var(--foreground)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-transform flex-shrink-0" />
              </Link>
            </div>


          </div>

          {/* RIGHT: API Interactive Terminal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col gap-4 relative w-full max-w-full overflow-hidden mt-6 md:mt-0 order-2 md:order-2"
          >
            <APIDemoConsole />
          </motion.div>

        </div>

        {/* scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-1.5 opacity-30">
          <div className="w-[1px] h-8 bg-[var(--foreground)] animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[var(--muted)]">scroll</span>
        </div>
      </section>
   {/* ═══════ GAMES ═══════ */}
      <section id="games-section" className="py-24 border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 md:px-10">

          {/* header */}
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[var(--accent)]" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Top-Up Games</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-[1000] tracking-tighter uppercase">
                Instant <span className="text-[var(--accent)]">Delivery</span>
              </h2>
            </div>
            <Link
              href="/games"
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
            >
              All Games <FiArrowRight size={12} />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-6 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-2xl bg-[var(--card)]/30 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-6 gap-3 sm:gap-4">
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
      {/* ═══════ MARQUEE ═══════ */}
      <section className="py-10 border-b border-[var(--border)] overflow-hidden relative bg-[var(--card)]/10">
        <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />
        <p className="text-center text-[9px] font-black uppercase tracking-[0.45em] text-[var(--muted)]/80 mb-5">
          Trusted across India
        </p>
        <div className="animate-marquee flex gap-3 w-max">
          {[...PARTNERS, ...PARTNERS].map((name, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--card)]/20 border border-white/[0.04] group hover:border-[var(--accent)]/20 transition-all cursor-default"
            >
              <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] text-[9px] font-black border border-[var(--accent)]/10">
                {name.charAt(0)}
              </div>
              <span className="text-[10px] font-bold text-[var(--muted)] whitespace-nowrap group-hover:text-[var(--foreground)] transition-colors">{name}</span>
            </div>
          ))}
        </div>
      </section>
  {/* ═══════ PRODUCTS ═══════ */}
      <section className="py-24 border-b border-[var(--border)] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 md:px-10">

          {/* header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[var(--accent)]" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Our Products</span>
              </div>
              <h2 className="text-2xl md:text-4xl font-[1000] tracking-tighter uppercase leading-none">
                Built for <span className="text-[var(--accent)]">Creators</span> &amp; Sellers
              </h2>
            </div>
            <Link
              href="/ourproducts"
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors self-start md:self-auto"
            >
              View all products <FiArrowUpRight size={12} />
            </Link>
          </div>

          {/* cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PRODUCTS.map((p, i) => (
              <motion.a
                key={p.id}
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22,1,0.36,1] }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group relative flex flex-col gap-5 p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-sm hover:border-[var(--accent)]/50 hover:shadow-xl hover:shadow-[var(--accent)]/10 transition-all duration-300 cursor-pointer"
              >
                {/* glow on hover */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at top left, ${p.accent}18 0%, transparent 70%)` }}
                />

                {/* top row */}
                <div className="flex items-start justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${p.accent}18`, border: `1px solid ${p.accent}30` }}
                  >
                    <p.icon size={20} style={{ color: p.accent }} />
                  </div>
                  <div className="flex items-center gap-2">
                    {p.isNew && (
                      <span className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest text-black animate-pulse"
                        style={{ background: p.accent }}>
                        NEW
                      </span>
                    )}
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[var(--muted)]/50 border border-[var(--border)] px-2 py-0.5 rounded-full">
                      {p.num}
                    </span>
                  </div>
                </div>

                {/* text */}
                <div className="flex-1 space-y-1.5">
                  <h3 className="text-base font-black uppercase italic tracking-tight leading-none">{p.name}</h3>
                  <p className="text-[9px] font-bold uppercase tracking-wide" style={{ color: p.accent }}>{p.tagline}</p>
                  <p className="text-[10px] text-[var(--muted)] leading-relaxed opacity-70 pt-1">{p.desc}</p>
                </div>

                {/* feature chips */}
                <div className="flex flex-wrap gap-1.5">
                  {p.features.map((f, j) => (
                    <span key={j} className="px-2 py-0.5 rounded-full bg-[var(--foreground)]/5 border border-[var(--border)] text-[8px] font-bold uppercase tracking-wide text-[var(--muted)]">
                      {f}
                    </span>
                  ))}
                </div>

                {/* cta */}
                <div
                  className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest mt-auto group-hover:gap-2 transition-all"
                  style={{ color: p.accent }}
                >
                  Get Started <FiArrowRight size={11} className="transition-transform group-hover:translate-x-1" />
                </div>

                {/* bottom accent line on hover */}
                <div
                  className="absolute bottom-0 left-6 right-6 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full"
                  style={{ background: `linear-gradient(to right, transparent, ${p.accent}, transparent)` }}
                />
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ SERVICES ═══════ */}
      {/* ═══════ API INFRASTRUCTURE BENTO GRID ═══════ */}
      <section className="py-24 border-b border-[var(--border)] relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[var(--accent)]/5 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">

          {/* header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-6 h-[2px] bg-[var(--accent)]" />
                <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Engine Features</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-[1000] tracking-tighter uppercase leading-none">
                B2B API <span className="text-[var(--accent)]">CAPABILITIES</span>
              </h2>
            </div>
            <Link
              href="/api-docs.html"
              target="_blank"
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              OpenAPI Specification <FiArrowUpRight size={14} />
            </Link>
          </div>

          {/* BENTO GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Bento 1: Large Feature Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 p-8 md:p-10 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between group relative overflow-hidden shadow-xl"
            >
              <div className="absolute -top-24 -right-24 w-60 h-60 bg-[var(--accent)]/10 rounded-full blur-3xl group-hover:bg-[var(--accent)]/20 transition-all" />
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                    AUTOMATED RECHARGE DISPATCH
                  </span>
                  <FiZap size={22} className="text-[var(--accent)]" />
                </div>
                <h3 className="text-2xl md:text-3xl font-[1000] tracking-tighter uppercase mb-3">
                  INSTANT DISPATCH ENGINE (&lt; 1.5s)
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed max-w-xl italic">
                  High-throughput order processing engine built for massive reseller concurrency. Connect once and dispatch Mobile Legends, Free Fire, PUBG, HOK, and 50+ titles automatically.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-[var(--border)]">
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-[var(--accent)]">1.2s</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Avg Delivery</div>
                </div>
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-emerald-400">99.99%</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Order Success</div>
                </div>
                <div>
                  <div className="text-xl md:text-2xl font-[1000] text-purple-400">50+</div>
                  <div className="text-[8px] font-black uppercase tracking-wider text-[var(--muted)] mt-0.5">Games Supported</div>
                </div>
              </div>
            </motion.div>

            {/* Bento 2: Player ID Validation */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="p-8 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    VALIDATION API
                  </span>
                  <FiCheck size={20} className="text-blue-400" />
                </div>
                <h3 className="text-xl font-[1000] tracking-tighter uppercase mb-3">
                  ZERO-ERROR NICKNAME CHECK
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed italic">
                  Verify user Player ID & Zone ID live before charging wallet credits. Eliminates wrong ID complaints.
                </p>
              </div>

              <div className="mt-6 p-3 rounded-2xl bg-black/60 border border-white/10 font-mono text-[9px] text-emerald-300">
                <div>GET /api/service/validate</div>
                <div className="text-gray-400 mt-1">✔ Username: "MythicGlory_99"</div>
              </div>
            </motion.div>

            {/* Bento 3: Reseller Wallet & Margin */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="p-8 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between group shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    RESELLER MARGINS
                  </span>
                  <FiCpu size={20} className="text-amber-400" />
                </div>
                <h3 className="text-xl font-[1000] tracking-tighter uppercase mb-3">
                  TIERED API DISCOUNTS
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed italic">
                  Auto-applied tier discounts up to 5% on bulk recharges. Instant UPI & USDT wallet auto-refills.
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between pt-4 border-t border-[var(--border)] text-[9px] font-black uppercase tracking-wider">
                <span className="text-[var(--muted)]">Wallet Auto-Refill</span>
                <span className="text-amber-400">Instant UPI / USDT</span>
              </div>
            </motion.div>

            {/* Bento 4: Live Webhooks */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="md:col-span-2 p-8 md:p-10 rounded-3xl bg-[var(--card)]/40 backdrop-blur-xl border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all flex flex-col justify-between group relative overflow-hidden shadow-xl"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      WEBHOOK CALLBACKS
                    </span>
                  </div>
                  <h3 className="text-2xl font-[1000] tracking-tighter uppercase mb-2">
                    REAL-TIME TRANSACTION STREAM
                  </h3>
                  <p className="text-xs text-[var(--muted)] leading-relaxed max-w-md italic">
                    Receive instant HTTP POST callbacks on your server or bot the millisecond top-up completes.
                  </p>
                </div>

                <Link
                  href="/dashboard/digital-gametopup/api-keys"
                  className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] hover:brightness-110 active:scale-95 transition-all text-center shadow-lg flex items-center justify-center"
                >
                  <span style={{ color: "#000000" }} className="text-black font-[1000] uppercase tracking-wider text-xs italic">Generate API Keys →</span>
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

    

   

      {/* ═══════ CTA ═══════ */}
      <section className="py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
              <div className="space-y-4 max-w-xl">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-[2px] bg-[var(--accent)]" />
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-[var(--accent)]">Ready to grow?</span>
                </div>
                <h2 className="text-3xl md:text-5xl font-[1000] tracking-tighter uppercase leading-none">
                  Grow your<br />
                  <span className="text-[var(--accent)]">Business</span> with us
                </h2>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Let's build your next big project together — stores, APIs, and gaming tools all in one place.
                </p>
              </div>

              <div className="flex flex-col gap-3 flex-shrink-0 w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="group flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl bg-[var(--accent)] hover:brightness-110 active:scale-95 transition-all w-full"
                >
                  <span style={{ color: "#000000" }} className="text-black font-[1000] uppercase tracking-wider text-xs md:text-sm italic">CONTACT US</span>
                  <span className="w-6 h-6 rounded-full bg-black/15 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <FiArrowRight size={13} style={{ color: "#000000" }} />
                  </span>
                </Link>
                <Link
                  href="/services"
                  className="text-center text-[10px] font-black uppercase tracking-[0.25em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors py-2"
                >
                  View Services →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}

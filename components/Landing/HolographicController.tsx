"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiZap,
  FiCreditCard,
  FiCheck,
  FiArrowUpRight,
  FiBell,
  FiShield,
} from "react-icons/fi";
import Link from "next/link";

/* ─────────────────────────────────────────────
   Hotspot definitions
   x / y  = percentage of the SVG viewBox (800 × 450)
   tip    = which side the tooltip card opens
───────────────────────────────────────────── */
type TipDir = "right" | "left" | "below";

interface Hotspot {
  id: string;
  label: string;
  desc: string;
  color: string;
  x: string;
  y: string;
  tip: TipDir;
  Icon: React.ElementType;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: "api",
    label: "50+ Games Catalog",
    desc: "Automated game top-ups & direct diamond dispatch",
    color: "#06b6d4",
    x: "29%",
    y: "44%",
    tip: "right",
    Icon: FiZap,
  },
  {
    id: "payments",
    label: "Instant Wallet",
    desc: "Automated deposit with UPI QR & USDT",
    color: "#ec4899",
    x: "50%",
    y: "30%",
    tip: "below",
    Icon: FiCreditCard,
  },
  {
    id: "validation",
    label: "Live ID Check",
    desc: "Real-time player nickname & server verification",
    color: "#8b5cf6",
    x: "68%",
    y: "44%",
    tip: "left",
    Icon: FiCheck,
  },
  {
    id: "webhooks",
    label: "Order Webhooks",
    desc: "Instant async order completion notifications",
    color: "#a855f7",
    x: "23%",
    y: "78%",
    tip: "right",
    Icon: FiBell,
  },
  {
    id: "security",
    label: "Enterprise Security",
    desc: "Encrypted API keys & rate-limited gateways",
    color: "#10b981",
    x: "77%",
    y: "78%",
    tip: "left",
    Icon: FiShield,
  },
];

/* ─────────────────────────────────────────────
   Tooltip card
───────────────────────────────────────────── */
function Tooltip({ h }: { h: Hotspot }) {
  const posClass: Record<TipDir, string> = {
    right: "left-6 top-1/2 -translate-y-1/2 ml-2",
    left: "right-6 top-1/2 -translate-y-1/2 mr-2",
    below: "top-6 left-1/2 -translate-x-1/2 mt-2",
  };
  return (
    <AnimatePresence>
      <motion.div
        className={`absolute z-30 pointer-events-none ${posClass[h.tip]}`}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
      >
        <div
          className="px-4 py-2.5 rounded-xl whitespace-nowrap shadow-2xl backdrop-blur-xl bg-[#0f111a]/95 border text-left"
          style={{
            borderColor: `${h.color}50`,
            boxShadow: `0 0 25px ${h.color}20, 0 10px 30px rgba(0,0,0,0.8)`,
          }}
        >
          <div className="flex items-center gap-2 mb-0.5">
            <h.Icon size={13} style={{ color: h.color }} />
            <span
              className="text-xs font-bold tracking-tight text-white"
            >
              {h.label}
            </span>
          </div>
          <p className="text-[11px] text-neutral-400">{h.desc}</p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ─────────────────────────────────────────────
   Hotspot marker (pulsing dot + tooltip)
───────────────────────────────────────────── */
function HotspotMarker({
  h,
  index,
  isActive,
  onEnter,
  onLeave,
}: {
  h: Hotspot;
  index: number;
  isActive: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  return (
    <motion.div
      className="absolute"
      style={{
        left: h.x,
        top: h.y,
        transform: "translate(-50%,-50%)",
        zIndex: 20,
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: 0.4 + index * 0.1,
        type: "spring",
        stiffness: 200,
        damping: 16,
      }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <div className="relative cursor-pointer p-2">
        {/* outer ping */}
        <motion.div
          className="absolute inset-2 rounded-full"
          style={{ border: `1.5px solid ${h.color}` }}
          animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: index * 0.4 }}
        />

        {/* core dot */}
        <motion.div
          className="w-4 h-4 rounded-full border-2 relative z-10 flex items-center justify-center"
          style={{
            borderColor: h.color,
            backgroundColor: `${h.color}35`,
            boxShadow: isActive
              ? `0 0 16px ${h.color}`
              : `0 0 8px ${h.color}60`,
          }}
          animate={isActive ? { scale: 1.25 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
        />

        {isActive && <Tooltip h={h} />}
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   The SVG game controller wireframe
   ViewBox: 0 0 800 450
───────────────────────────────────────────── */
function ControllerSVG({ active }: { active: string | null }) {
  const cyanOpacity = [0.6, 0.9, 0.6];
  const purpleOpacity = [0.4, 0.8, 0.4];

  return (
    <svg
      viewBox="0 0 800 450"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <filter id="hc-glow-c" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="hc-glow-p" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── TOP BODY ARC ── */}
      <motion.path
        d="M 195 230 C 192 195 188 160 193 132 C 196 108 203 90 217 78 C 230 66 250 60 270 62 C 287 64 298 74 308 88 C 337 64 368 54 400 54 C 432 54 463 64 492 88 C 502 74 513 64 530 62 C 550 60 570 66 583 78 C 597 90 604 108 607 132 C 612 160 608 195 605 230"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.2, repeat: Infinity }}
      />

      {/* ── SIDES & BOTTOM ── */}
      <motion.path
        d="M 195 230 C 192 252 191 264 193 276 L 260 284"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.2, repeat: Infinity, delay: 0.4 }}
      />
      <motion.path
        d="M 605 230 C 608 252 609 264 607 276 L 540 284"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.2, repeat: Infinity, delay: 0.8 }}
      />

      <motion.path
        d="M 260 284 Q 330 296 400 296 Q 470 296 540 284"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.6, repeat: Infinity, delay: 1 }}
      />

      {/* ── GRIPS ── */}
      <motion.path
        d="M 193 276 C 182 296 172 322 168 352 C 164 378 170 402 186 414 C 201 424 226 422 246 414 C 265 406 275 386 277 360 C 279 336 272 310 263 288 L 260 284"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.2, repeat: Infinity, delay: 0.5 }}
      />
      <motion.path
        d="M 607 276 C 618 296 628 322 632 352 C 636 378 630 402 614 414 C 599 424 574 422 554 414 C 535 406 525 386 523 360 C 521 336 528 310 537 288 L 540 284"
        stroke="#06b6d4"
        strokeWidth="1.6"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 3.2, repeat: Infinity, delay: 0.9 }}
      />

      {/* ── TRIGGERS & SHOULDERS ── */}
      <motion.path
        d="M 194 125 C 190 103 192 77 202 62 C 212 48 230 44 250 48 C 270 52 282 67 286 86"
        stroke="#8b5cf6"
        strokeWidth="1.5"
        filter="url(#hc-glow-p)"
        animate={{ opacity: purpleOpacity }}
        transition={{ duration: 2.1, repeat: Infinity }}
      />
      <motion.path
        d="M 606 125 C 610 103 608 77 598 62 C 588 48 570 44 550 48 C 530 52 518 67 514 86"
        stroke="#8b5cf6"
        strokeWidth="1.5"
        filter="url(#hc-glow-p)"
        animate={{ opacity: purpleOpacity }}
        transition={{ duration: 2.1, repeat: Infinity, delay: 0.55 }}
      />

      {/* ── D-PAD & BUTTONS ── */}
      <motion.rect
        x="204"
        y="188"
        width="64"
        height="22"
        rx="5"
        stroke="#06b6d4"
        strokeWidth="1.5"
        fill="rgba(6,182,212,0.06)"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 2.1, repeat: Infinity }}
      />
      <motion.rect
        x="225"
        y="167"
        width="22"
        height="64"
        rx="5"
        stroke="#06b6d4"
        strokeWidth="1.5"
        fill="rgba(6,182,212,0.06)"
        filter="url(#hc-glow-c)"
        animate={{ opacity: cyanOpacity }}
        transition={{ duration: 2.1, repeat: Infinity, delay: 0.3 }}
      />

      {/* ── STICKS ── */}
      <motion.circle
        cx="308"
        cy="242"
        r="28"
        stroke="#06b6d4"
        strokeWidth="1.5"
        fill="rgba(6,182,212,0.04)"
        filter="url(#hc-glow-c)"
      />
      <motion.circle
        cx="462"
        cy="242"
        r="28"
        stroke="#06b6d4"
        strokeWidth="1.5"
        fill="rgba(6,182,212,0.04)"
        filter="url(#hc-glow-c)"
      />

      {/* ── TOUCHPAD / CENTRE ── */}
      <motion.rect
        x="350"
        y="116"
        width="100"
        height="64"
        rx="10"
        stroke="#8b5cf6"
        strokeWidth="1.5"
        fill="rgba(139,92,246,0.07)"
        filter="url(#hc-glow-p)"
      />
      <motion.circle
        cx="400"
        cy="195"
        r="16"
        stroke="#8b5cf6"
        strokeWidth="1.5"
        fill="rgba(139,92,246,0.08)"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Main exported section
───────────────────────────────────────────── */
export default function HolographicController() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* ── Controller + Hotspots ── */}
      <div
        className="relative w-full mx-auto select-none"
        style={{ aspectRatio: "16/9", maxWidth: "520px" }}
      >
        <div className="w-full h-full">
          <ControllerSVG active={active} />
        </div>

        {/* Hotspot markers */}
        {HOTSPOTS.map((h, i) => (
          <HotspotMarker
            key={h.id}
            h={h}
            index={i}
            isActive={active === h.id}
            onEnter={() => setActive(h.id)}
            onLeave={() => setActive(null)}
          />
        ))}
      </div>

      {/* ── Bottom interactive pills ── */}
      <div className="mt-8 flex flex-wrap justify-center gap-2.5">
        {HOTSPOTS.map((h) => (
          <button
            key={h.id}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              active === h.id
                ? "bg-white/[0.1] border-white/40 text-white shadow-lg shadow-cyan-500/10 scale-105"
                : "bg-white/[0.03] border-white/[0.08] text-neutral-400 hover:text-white hover:bg-white/[0.06]"
            }`}
            onMouseEnter={() => setActive(h.id)}
            onMouseLeave={() => setActive(null)}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: h.color }}
            />
            <span>{h.label}</span>
          </button>
        ))}

        <Link
          href="/api-docs.html"
          target="_blank"
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-all"
        >
          <span>API Docs</span>
          <FiArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}

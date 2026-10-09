"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { formatPrice } from "@/utils/currency";
import { useAuthStore } from "../../store/useAuthStore";
import { useTheme } from "@/hooks/useTheme";

import { FiChevronRight, FiLogOut, FiCheckCircle, FiShield, FiZap, FiMenu, FiX, FiLayers, FiCompass, FiGrid, FiShoppingBag, FiMessageSquare, FiUser, FiBell, FiUsers, FiKey, FiGift, FiGlobe, FiBarChart2, FiExternalLink, FiCreditCard, FiLogIn } from "react-icons/fi";

/* ================= CONFIG ================= */
const HEADER_CONFIG = {
  logo: {
    darkSrc: "/bb-api-logo.png",
    lightSrc: "/bb-api-logo-light.png",
    alt: "Blue Buff API",
    width: 180,
    height: 54,
  },

  nav: [
    { label: "Top-Up", href: "/games", icon: <FiShoppingBag size={14} />, color: "#a855f7" }, // Purple
    { label: "Services", href: "/services", icon: <FiGrid size={14} />, color: "#10b981" }, // Emerald
    { label: "Products", href: "/ourproducts", icon: <FiGlobe size={14} />, color: "#00f5ff" }, // Cyan
  ],

    userMenu: {
    sections: [
      {
        title: "Main",
        color: "#e879f9", // Fuchsia
        items: [
          { label: "Dashboard", href: "/dashboard", icon: <FiGrid size={14} />, desc: "Go to Dashboard", color: "#e879f9" },
        ]
      },
      {
        title: "Support",
        color: "#10b981", // Emerald
        items: [
          { label: "Help Center", href: "/dashboard/support", icon: <FiMessageSquare size={14} />, desc: "Get help 24/7", color: "#10b981" },
        ]
      }
    ],
    roles: {
      owner: { label: "Admin Console", href: "/owner-panal", icon: <FiZap size={14} /> },
    },
  },
};

export default function Header() {
  const theme = useTheme();
  const logoSrc = theme === "light" ? HEADER_CONFIG.logo.lightSrc : HEADER_CONFIG.logo.darkSrc;
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("/");
  const [expandedSections, setExpandedSections] = useState(() => 
    HEADER_CONFIG.userMenu.sections.reduce((acc, sec) => ({ 
      ...acc, 
      [sec.title]: true
    }), {})
  );

  const toggleSection = (title) => {
    setExpandedSections(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const { userDetails, walletBalance, isAuthenticated, token, logout, fetchUser } = useAuthStore();
  
  // Map useAuthStore state to the legacy `user` variable expected by Header.jsx
  const user = isAuthenticated ? {
    name: userDetails.name,
    email: userDetails.email,
    userId: userDetails.userId,
    userType: userDetails.userType,
    avatar: typeof window !== "undefined" ? localStorage.getItem("avatar") : "",
  } : null;

  const loading = false; // Handled smoothly by Zustand now

  const dropdownRef = useRef(null);


  /* ================= AUTH ================= */
  useEffect(() => {
    // Rely on global Zustand store for authentication.
    fetchUser();
  }, [fetchUser]);

  const [showLogoutToast, setShowLogoutToast] = useState(false);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setShowLogoutToast(true);
    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  };

  /* ================= SCROLL ================= */
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ================= OUTSIDE CLICK ================= */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }

    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (userMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [userMenuOpen]);

  if (pathname?.startsWith("/owner-panal")) {
    return null;
  }

  return (
    <header
      className={`fixed top-0 w-full transition-all duration-500 ${scrolled
        ? "backdrop-blur-3xl bg-[var(--background)]/80 shadow-sm border-b border-[var(--border)] active-header"
        : "bg-transparent"
        }`}
      style={{ zIndex: userMenuOpen ? 2147483647 : 1000 }}
    >
      <div className={`absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-0"}`} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10">
        <div className="flex items-center justify-between h-14 md:h-16">

          <div className="flex-1 flex items-center justify-start">
            <Link href="/" className="relative z-10 flex-shrink-0 flex items-center">
              <div className="hover:scale-105 active:scale-95 transition-transform flex items-center">
                <Image
                  key={logoSrc}
                  src={logoSrc}
                  alt={HEADER_CONFIG.logo.alt}
                  width={HEADER_CONFIG.logo.width}
                  height={HEADER_CONFIG.logo.height}
                  priority
                  className="h-11 sm:h-12 md:h-13 w-auto object-contain transition-all duration-300"
                />
              </div>
            </Link>
          </div>

          <nav className="hidden xl:flex items-center space-x-0.5 justify-center flex-shrink-0">
            {HEADER_CONFIG.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setActiveNav(item.href)}
                className="relative px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] italic text-[var(--muted)] hover:text-[var(--accent)] transition-all group flex items-center gap-2"
              >
                <span className="relative z-10 opacity-70 group-hover:opacity-100 transition-all" style={{ color: item.color }}>{item.icon}</span>
                <span className="relative z-10">{item.label}</span>
                <motion.span
                  initial={false}
                  animate={{ width: activeNav === item.href ? "100%" : "0%" }}
                  className="absolute bottom-0 left-0 h-[2px] bg-[var(--accent)] shadow-[0_0_10px_rgba(var(--accent-rgb),0.5)] transition-all duration-300"
                />
                <div className="absolute inset-0 bg-[var(--accent)]/0 group-hover:bg-[var(--accent)]/5 transition-colors duration-300" />
              </Link>
            ))}
          </nav>

          <div className="flex-1 flex items-center justify-end gap-2 sm:gap-3" ref={dropdownRef}>
            <ThemeToggle />
            <button
              onClick={() => setUserMenuOpen((p) => !p)}
              aria-label="User menu"
              className="hover:scale-105 active:scale-95 relative flex items-center gap-1.5 p-1 pr-2 rounded-full border border-[var(--border)] bg-[var(--card)]/50 hover:bg-[var(--foreground)]/5 backdrop-blur-md transition-all duration-300 shadow-sm group"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center bg-[var(--accent)]/10 shadow-inner flex-shrink-0">
                {user?.avatar ? (
                  <Image src={user.avatar} alt="Avatar" width={28} height={28} className="object-cover w-full h-full" />
                ) : (
                  <FiUser className="text-[var(--accent)] text-xs" />
                )}
              </div>
              <FiChevronRight className="text-[var(--foreground)]/70 group-hover:text-[var(--foreground)] transition-colors" size={14} />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setUserMenuOpen(false)}
                    className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[2147483646] !pointer-events-auto"
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
                  />

                  <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed right-0 top-0 h-[100dvh] w-[88%] max-w-[360px] z-[2147483647] flex flex-col justify-between overflow-hidden border-l border-[var(--border)] shadow-2xl"
                    style={{ background: 'var(--background)' }}
                  >
                    {/* Ambient glow */}
                    <div className="absolute inset-0 bg-[var(--background)] pointer-events-none" />
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-[var(--accent)] opacity-[0.08] blur-[80px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent pointer-events-none" />

                    {/* ── PROFILE HEADER ── */}
                    <div className="relative z-10 px-3.5 py-2.5 border-b border-[var(--border)]/70 bg-[var(--card)]/40 backdrop-blur-md">
                      <div className="flex items-center justify-between gap-2.5">
                        {user ? (
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden ring-1 ring-[var(--accent)]/30 bg-gradient-to-br from-[var(--accent)]/15 to-[var(--accent)]/5 text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                              {user?.avatar ? (
                                <Image src={user.avatar} alt="Avatar" width={36} height={36} className="object-cover w-full h-full" />
                              ) : (
                                <span>{user.name?.charAt(0)?.toUpperCase()}</span>
                              )}
                              <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-[var(--background)]" />
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-[var(--foreground)] tracking-tight truncate">{user.name}</span>
                                <span className="text-[8px] font-mono font-semibold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.2 rounded-full border border-[var(--accent)]/20 shrink-0">
                                  {user.userType || "User"}
                                </span>
                              </div>
                              <span className="text-[10px] text-[var(--muted)] font-mono truncate">{user.email}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                              <FiUser size={16} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[var(--foreground)]">Guest Account</p>
                              <p className="text-[10px] text-[var(--muted)]">Sign in for full access</p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-0.5 shrink-0">
                          {user && (
                            <button
                              onClick={handleLogout}
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-rose-500/10 text-[var(--muted)] hover:text-rose-500 transition-colors"
                              title="Logout"
                            >
                              <FiLogOut size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => setUserMenuOpen(false)}
                            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
                            title="Close"
                          >
                            <FiX size={15} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* ── DRAWER BODY ── */}
                    <div className="relative z-10 flex-1 overflow-y-auto px-3.5 py-2.5 space-y-2.5 custom-scrollbar">

                      {user ? (
                        <>
                          {/* 1. WALLET BALANCE COMPACT CARD */}
                          <div className="px-3 py-2.5 rounded-xl bg-gradient-to-br from-[var(--card)] via-[var(--card)] to-[var(--card)]/60 border border-[var(--border)] relative overflow-hidden group shadow-xs">
                            <div className="absolute -top-10 -right-10 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl pointer-events-none group-hover:bg-emerald-500/15 transition-all" />
                            <div className="relative z-10 flex items-center justify-between">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[9.5px] font-mono uppercase tracking-wider text-[var(--muted)]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  <span>Wallet Balance</span>
                                </div>
                                <p className="text-lg font-bold font-mono tracking-tight text-[var(--foreground)]">
                                  {formatPrice(walletBalance)}
                                </p>
                              </div>
                              <Link
                                href="/dashboard/digital-gametopup/wallet"
                                onClick={() => setUserMenuOpen(false)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[10.5px] font-semibold transition-all flex items-center gap-1 shadow-sm active:scale-95"
                              >
                                <span>+ Top Up</span>
                                <FiChevronRight size={11} />
                              </Link>
                            </div>
                          </div>

                          {/* 2. TOP QUICK NAVIGATION PILLS (Horizontal Compact) */}
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { label: "Top-Up", href: "/games", icon: <FiShoppingBag size={13} />, bg: "bg-purple-500/5 hover:bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400" },
                              { label: "Services", href: "/services", icon: <FiGrid size={13} />, bg: "bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400" },
                              { label: "Products", href: "/ourproducts", icon: <FiGlobe size={13} />, bg: "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" },
                            ].map((pill) => (
                              <Link
                                key={pill.label}
                                href={pill.href}
                                onClick={() => setUserMenuOpen(false)}
                                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border transition-all text-center group ${pill.bg}`}
                              >
                                <span className="group-hover:scale-105 transition-transform shrink-0">
                                  {pill.icon}
                                </span>
                                <span className="text-[11px] font-semibold text-[var(--foreground)] truncate">
                                  {pill.label}
                                </span>
                              </Link>
                            ))}
                          </div>

                          {/* 3. PLATFORM & ORDERS (Grouped List) */}
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-mono uppercase tracking-wider text-[var(--muted)]/80 px-1 font-semibold">
                              Platform
                            </p>
                            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/40 overflow-hidden divide-y divide-[var(--border)]/60">
                              {[
                                { label: "My Orders", href: "/dashboard/digital-gametopup/orders", icon: <FiShoppingBag size={12} />, badge: null, iconBg: "bg-blue-500/10 text-blue-500" },
                                { label: "API Keys", href: "/dashboard/digital-gametopup/api-keys", icon: <FiKey size={12} />, badge: "REST", iconBg: "bg-amber-500/10 text-amber-500" },
                                { label: "Analytics", href: "/dashboard/digital-gametopup/analytics", icon: <FiBarChart2 size={12} />, badge: null, iconBg: "bg-purple-500/10 text-purple-500" },
                              ].map((item) => (
                                <Link
                                  key={item.label}
                                  href={item.href}
                                  onClick={() => setUserMenuOpen(false)}
                                  className="flex items-center justify-between px-3 py-2 hover:bg-[var(--card)] transition-colors group"
                                >
                                  <div className="flex items-center gap-2">
                                    <div className={`w-5.5 h-5.5 rounded-md flex items-center justify-center shrink-0 ${item.iconBg}`}>
                                      {item.icon}
                                    </div>
                                    <span className="text-[11.5px] font-medium text-[var(--foreground)]">{item.label}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    {item.badge && (
                                      <span className="text-[8.5px] font-mono uppercase text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.2 rounded font-semibold">
                                        {item.badge}
                                      </span>
                                    )}
                                    <FiChevronRight size={12} className="text-[var(--muted)] group-hover:text-[var(--foreground)] group-hover:translate-x-0.5 transition-all" />
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>

                          {/* 4. ACCOUNT & REWARDS (Grouped List) */}
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-mono uppercase tracking-wider text-[var(--muted)]/80 px-1 font-semibold">
                              Account & Rewards
                            </p>
                            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/40 overflow-hidden divide-y divide-[var(--border)]/60">
                              {[
                                { label: "Refer & Earn", href: "/dashboard/earning/referral", icon: <FiUsers size={12} />, badge: "Bonus", iconBg: "bg-emerald-500/10 text-emerald-500" },
                                { label: "Redeem Code", href: "/dashboard/earning/redeem", icon: <FiGift size={12} />, badge: null, iconBg: "bg-rose-500/10 text-rose-500" },
                                { label: "Account Profile", href: "/dashboard/account", icon: <FiUser size={12} />, badge: null, iconBg: "bg-indigo-500/10 text-indigo-500" },
                                { label: "Support Desk", href: "/dashboard/support", icon: <FiMessageSquare size={12} />, badge: "24/7", iconBg: "bg-sky-500/10 text-sky-500" },
                              ].map((item) => (
                                <Link
                                  key={item.label}
                                  href={item.href}
                                  onClick={() => setUserMenuOpen(false)}
                                  className="flex items-center justify-between px-3 py-2 hover:bg-[var(--card)] transition-colors group"
                                >
                                  <div className="flex items-center gap-2">
                                    <div className={`w-5.5 h-5.5 rounded-md flex items-center justify-center shrink-0 ${item.iconBg}`}>
                                      {item.icon}
                                    </div>
                                    <span className="text-[11.5px] font-medium text-[var(--foreground)]">{item.label}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    {item.badge && (
                                      <span className="text-[8.5px] font-mono uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded font-semibold">
                                        {item.badge}
                                      </span>
                                    )}
                                    <FiChevronRight size={12} className="text-[var(--muted)] group-hover:text-[var(--foreground)] group-hover:translate-x-0.5 transition-all" />
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>

                          {/* 5. ADMIN CONSOLE (Owner Special) */}
                          {user?.userType === "owner" && (
                            <Link
                              href="/owner-panal"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/25 hover:border-purple-500/50 transition-all group"
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md bg-purple-600 text-white flex items-center justify-center shadow-xs">
                                  <FiZap size={12} />
                                </div>
                                <div className="text-left">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-[var(--foreground)]">Admin Console</span>
                                    <span className="text-[7.5px] font-mono uppercase font-bold text-purple-600 dark:text-purple-400 bg-purple-500/15 px-1 py-0.2 rounded border border-purple-500/20">
                                      OWNER
                                    </span>
                                  </div>
                                  <p className="text-[9.5px] text-[var(--muted)]">Manage products, users & API</p>
                                </div>
                              </div>
                              <FiChevronRight size={12} className="text-[var(--muted)] group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all" />
                            </Link>
                          )}
                        </>
                      ) : (
                        /* GUEST USER VIEW */
                        <div className="space-y-4 py-1">
                          {/* SIGN IN HERO CTA CARD */}
                          <div className="relative overflow-hidden rounded-2xl border border-[var(--accent)]/20 bg-gradient-to-b from-[var(--accent)]/10 via-[var(--card)] to-[var(--card)] p-4 shadow-sm">
                            <div className="absolute -top-12 -right-12 w-28 h-28 bg-[var(--accent)]/15 rounded-full blur-2xl pointer-events-none" />
                            
                            <div className="relative z-10 space-y-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent)]/70 text-white flex items-center justify-center shadow-md shadow-[var(--accent)]/20">
                                    <FiZap size={15} />
                                  </div>
                                  <div>
                                    <h4 className="text-xs font-bold text-[var(--foreground)] tracking-tight">Welcome to BlueBuff</h4>
                                    <p className="text-[10px] text-[var(--muted)]">Automated Game Top-Up & API</p>
                                  </div>
                                </div>
                                <span className="text-[9px] font-mono font-bold uppercase text-[var(--accent)] bg-[var(--accent)]/10 border border-[var(--accent)]/20 px-1.5 py-0.5 rounded-md">
                                  Fast
                                </span>
                              </div>

                              <div className="pt-0.5">
                                <Link
                                  href="/login"
                                  onClick={() => setUserMenuOpen(false)}
                                  className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-[0.98] text-white text-xs font-bold shadow-md shadow-[var(--accent)]/25 transition-all"
                                >
                                  <FiLogIn size={13} />
                                  <span>Sign In / Register</span>
                                </Link>
                              </div>
                            </div>
                          </div>

                          {/* QUICK ACCESS (COMPACT PILLS) */}
                          <div className="grid grid-cols-3 gap-1.5">
                            {[
                              { label: "Top-Up", href: "/games", icon: <FiShoppingBag size={13} />, bg: "bg-purple-500/5 hover:bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400" },
                              { label: "Services", href: "/services", icon: <FiGrid size={13} />, bg: "bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400" },
                              { label: "Products", href: "/ourproducts", icon: <FiGlobe size={13} />, bg: "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" },
                            ].map((pill) => (
                              <Link
                                key={pill.label}
                                href={pill.href}
                                onClick={() => setUserMenuOpen(false)}
                                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border transition-all text-center group active:scale-95 ${pill.bg}`}
                              >
                                <span className="group-hover:scale-105 transition-transform shrink-0">
                                  {pill.icon}
                                </span>
                                <span className="text-[11px] font-semibold text-[var(--foreground)] truncate">
                                  {pill.label}
                                </span>
                              </Link>
                            ))}
                          </div>

                          {/* EXPLORE / UTILITY LIST */}
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)]/80 px-1 font-semibold">
                              Resources & Help
                            </p>
                            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/40 overflow-hidden divide-y divide-[var(--border)]/60">
                              <Link
                                href="/dashboard/support"
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center justify-between px-3 py-2.5 hover:bg-[var(--card)] transition-colors group"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-6 h-6 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                                    <FiMessageSquare size={13} />
                                  </div>
                                  <div>
                                    <p className="text-[11.5px] font-semibold text-[var(--foreground)]">Support Desk</p>
                                    <p className="text-[9.5px] text-[var(--muted)]">Get help 24/7 via live tickets</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[8.5px] font-mono uppercase text-sky-500 bg-sky-500/10 px-1.5 py-0.5 rounded font-semibold">
                                    24/7
                                  </span>
                                  <FiChevronRight size={13} className="text-[var(--muted)] group-hover:text-[var(--foreground)] group-hover:translate-x-0.5 transition-all" />
                                </div>
                              </Link>

                              <Link
                                href="/services"
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center justify-between px-3 py-2.5 hover:bg-[var(--card)] transition-colors group"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                                    <FiKey size={13} />
                                  </div>
                                  <div>
                                    <p className="text-[11.5px] font-semibold text-[var(--foreground)]">Developer API</p>
                                    <p className="text-[9.5px] text-[var(--muted)]">Documentation & integration</p>
                                  </div>
                                </div>
                                <FiChevronRight size={13} className="text-[var(--muted)] group-hover:text-[var(--foreground)] group-hover:translate-x-0.5 transition-all" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* ── FOOTER INFO TEXT ── */}
                    <div className="relative z-10 py-2.5 px-3 border-t border-[var(--border)] bg-[var(--card)]/20 flex-shrink-0 text-center">
                      <p className="text-[10px] font-mono text-[var(--muted)]">
                        A Product from{" "}
                        <a
                          href="https://bluebuff.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 underline font-medium hover:text-blue-400"
                        >
                          bluebuff.in
                        </a>
                      </p>
                    </div>


                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showLogoutToast && (
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[2000]">
            <div className="px-6 py-3 rounded-full bg-[var(--card)] border border-green-500/20 flex items-center gap-3 shadow-xl backdrop-blur-xl">
              <FiCheckCircle className="text-green-500" size={18} />
              <span className="text-xs font-bold text-[var(--foreground)]">Logout Successful</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </header>
  );
}

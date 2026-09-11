"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "../ThemeToggle/ThemeToggle";
import { formatPrice } from "@/utils/currency";
import { useAuthStore } from "../../store/useAuthStore";

import { FiChevronRight, FiLogOut, FiCheckCircle, FiShield, FiZap, FiMenu, FiX, FiLayers, FiCompass, FiGrid, FiShoppingBag, FiMessageSquare, FiUser, FiBell, FiUsers, FiKey, FiGift, FiGlobe, FiBarChart2, FiExternalLink, FiCreditCard, FiLogIn } from "react-icons/fi";

/* ================= CONFIG ================= */
const HEADER_CONFIG = {
  logo: {
    src: "/bb-api-logo.png",
    alt: "Blue Buff API",
    width: 140,
    height: 40,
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

  return (
    <header
      className={`fixed top-0 w-full transition-all duration-500 ${scrolled
        ? "backdrop-blur-3xl bg-[var(--background)]/80 shadow-2xl border-b border-[var(--border)] active-header"
        : "bg-transparent"
        }`}
      style={{ zIndex: userMenuOpen ? 2147483647 : 1000 }}
    >
      <div className={`absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-0"}`} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-10">
        <div className="flex items-center justify-between h-14 md:h-16">

          <div className="flex-1 flex items-center justify-start">
            <Link href="/" className="relative z-10 flex-shrink-0">
              <div className="hover:scale-105 active:scale-95 transition-transform">
                <Image
                  src={HEADER_CONFIG.logo.src}
                  alt={HEADER_CONFIG.logo.alt}
                  width={180}
                  height={54}
                  priority
                  className="h-11 sm:h-12 md:h-13 w-auto transition-all duration-300"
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
                    className="fixed right-0 top-0 h-[100dvh] w-[85%] max-w-[360px] z-[2147483647] flex flex-col overflow-hidden"
                    style={{ background: 'var(--background)' }}
                  >
                    {/* Ambient glow */}
                    <div className="absolute inset-0 bg-[var(--background)] pointer-events-none" />
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-[var(--accent)] opacity-[0.07] blur-[80px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent pointer-events-none" />

                    {/* ── PROFILE HEADER ── */}
                    <div className="relative z-10 px-4 pt-4 pb-3 border-b border-[var(--border)]">
                      <div className="flex items-center justify-between gap-2">
                        {user ? (
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="w-10 h-10 rounded-xl overflow-hidden bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 font-black text-sm flex-shrink-0">
                              {user?.avatar ? (
                                <Image src={user.avatar} alt="Avatar" width={40} height={40} className="object-cover w-full h-full" />
                              ) : (
                                <span>{user.name?.charAt(0)}</span>
                              )}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-black text-[var(--foreground)] truncate">{user.name}</span>
                                <span className="text-[8px] font-black uppercase text-blue-500 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">{user.userType || "User"}</span>
                              </div>
                              <span className="text-[10px] text-[var(--muted)] truncate">{user.email}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                              <FiUser size={18} />
                            </div>
                            <div>
                              <p className="text-xs font-black text-[var(--foreground)]">Guest User</p>
                              <p className="text-[9px] text-[var(--muted)]">Sign in to continue</p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-1 flex-shrink-0">
                          {user && (
                            <button onClick={handleLogout} className="w-7 h-7 rounded-lg hover:bg-red-500/10 flex items-center justify-center text-red-400 transition-colors" title="Logout">
                              <FiLogOut size={14} />
                            </button>
                          )}
                          <button onClick={() => setUserMenuOpen(false)} className="w-7 h-7 rounded-lg hover:bg-[var(--foreground)]/8 flex items-center justify-center text-[var(--muted)] transition-colors">
                            <FiX size={16} />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* ── DRAWER BODY ── */}
                    <div className="relative z-10 flex-1 overflow-y-auto px-4 py-3 space-y-3 custom-scrollbar">

                      {user ? (
                        <>
                          {/* 1. TOP ACTION ROW */}
                          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                            {[
                              { label: "TOP-UP", href: "/games", icon: <FiShoppingBag size={14} />, color: "#a855f7" },
                              { label: "SERVICES", href: "/services", icon: <FiGrid size={14} />, color: "#10b981" },
                              { label: "PRODUCTS", href: "/ourproducts", icon: <FiGlobe size={14} />, color: "#06b6d4" },
                            ].map((pill) => (
                              <Link
                                key={pill.label}
                                href={pill.href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--foreground)]/[0.04] transition-all text-center group shadow-xs"
                              >
                                <span style={{ color: pill.color }} className="group-hover:scale-110 transition-transform">
                                  {pill.icon}
                                </span>
                                <span className="text-[8px] font-black uppercase tracking-wider text-[var(--foreground)] truncate w-full">
                                  {pill.label}
                                </span>
                              </Link>
                            ))}
                          </div>

                          {/* 2. FEATURED ACTION CARDS (Full Width) */}
                          <div className="space-y-2">
                            {/* MY ORDERS */}
                            <Link
                              href="/dashboard/digital-gametopup/orders"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center justify-between p-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 hover:bg-cyan-500/10 transition-all group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center flex-shrink-0">
                                  <FiShoppingBag size={16} />
                                </div>
                                <div>
                                  <p className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">MY ORDERS</p>
                                  <p className="text-[9px] text-[var(--muted)] uppercase tracking-wider">TRACK YOUR TOP-UPS &amp; API LOGS</p>
                                </div>
                              </div>
                              <FiChevronRight size={14} className="text-[var(--muted)] group-hover:text-cyan-400 transition-transform" />
                            </Link>

                            {/* MY WALLET */}
                            <Link
                              href="/dashboard/digital-gametopup/wallet"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center justify-between p-3 rounded-2xl border border-pink-500/20 bg-pink-500/5 hover:bg-pink-500/10 transition-all group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center flex-shrink-0">
                                  <FiCreditCard size={16} />
                                </div>
                                <div>
                                  <p className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">MY WALLET</p>
                                  <p className="text-[9px] text-[var(--muted)] uppercase tracking-wider">BALANCE &amp; RECHARGE</p>
                                </div>
                              </div>
                              <span className="text-xs font-black text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full border border-pink-500/20">
                                {formatPrice(walletBalance)}
                              </span>
                            </Link>
                          </div>

                          {/* 3. COMPACT 2x2 ACTION GRID */}
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { label: "ANALYTICS", desc: "SALES & REVENUE", href: "/dashboard/digital-gametopup/analytics", icon: <FiBarChart2 size={14} />, color: "#f59e0b" },
                              { label: "API KEYS", desc: "DEVELOPER ACCESS", href: "/dashboard/digital-gametopup/api-keys", icon: <FiKey size={14} />, color: "#10b981" },
                              { label: "REFER & EARN", desc: "EARN REWARDS", href: "/dashboard/earning/referral", icon: <FiUsers size={14} />, color: "#8b5cf6" },
                              { label: "REDEEM CODE", desc: "CLAIM GIFT CREDITS", href: "/dashboard/earning/redeem", icon: <FiGift size={14} />, color: "#ec4899" },
                            ].map((item) => (
                              <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex flex-col p-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)]/50 hover:border-[var(--accent)]/40 transition-all group"
                              >
                                <div className="flex items-center gap-2 mb-1.5">
                                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${item.color}15`, color: item.color }}>
                                    {item.icon}
                                  </div>
                                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--foreground)]">{item.label}</span>
                                </div>
                                <span className="text-[8px] font-bold text-[var(--muted)] uppercase tracking-tight">{item.desc}</span>
                              </Link>
                            ))}
                          </div>

                          {/* 4. THIN BOTTOM LINK ROWS */}
                          <div className="space-y-1 pt-1">
                            {[
                              { label: "MY PROFILE", desc: "VIEW & EDIT PROFILE", href: "/dashboard/account", icon: <FiUser size={14} /> },
                              { label: "SUPPORT", desc: "GET HELP 24/7", href: "/dashboard/support", icon: <FiMessageSquare size={14} /> },
                            ].map((row) => (
                              <Link
                                key={row.label}
                                href={row.href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--card)]/30 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all group"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-6 h-6 rounded-lg bg-[var(--foreground)]/5 text-[var(--muted)] flex items-center justify-center group-hover:text-[var(--accent)] transition-colors">
                                    {row.icon}
                                  </div>
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-wider text-[var(--foreground)]">{row.label}</p>
                                    <p className="text-[8px] text-[var(--muted)] uppercase tracking-wider">{row.desc}</p>
                                  </div>
                                </div>
                                <FiChevronRight size={13} className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-transform" />
                              </Link>
                            ))}
                          </div>

                          {/* 5. ADMIN CONSOLE (for Owner) */}
                          {user?.userType === "owner" && (
                            <Link
                              href="/owner-panal"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-purple-950 border border-purple-500/40 transition-all group shadow-lg mt-2"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow">
                                  <FiZap size={15} />
                                </div>
                                <div>
                                  <p className="text-xs font-black uppercase tracking-widest text-white">ADMIN CONSOLE</p>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[8px] font-black uppercase bg-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/40">OWNER</span>
                                    <span className="text-[8px] font-bold text-emerald-400 flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" /> Active</span>
                                  </div>
                                </div>
                              </div>
                              <FiChevronRight size={14} className="text-purple-300 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                          )}
                        </>
                      ) : (
                        /* GUEST USER VIEW */
                        <div className="space-y-3.5 py-1">
                          {/* SIGN IN CTA CARD */}
                          <div className="p-4 rounded-2xl border border-[var(--accent)]/20 bg-gradient-to-br from-[var(--accent)]/10 via-[var(--card)] to-transparent relative overflow-hidden shadow-sm">
                            <div className="relative z-10 space-y-2.5">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shadow-sm">
                                  <FiLogIn size={14} />
                                </div>
                                <p className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">Welcome to BlueBuff</p>
                              </div>
                              <p className="text-[10px] text-[var(--muted)] leading-relaxed">
                                Sign in to access your wallet, track top-up orders, use developer API keys, and earn rewards.
                              </p>
                              <Link
                                href="/login"
                                onClick={() => setUserMenuOpen(false)}
                                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-black uppercase tracking-wider hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_4px_12px_rgba(var(--accent-rgb),0.25)]"
                              >
                                <FiLogIn size={13} />
                                <span>Sign In / Register</span>
                              </Link>
                            </div>
                          </div>

                          {/* PUBLIC EXPLORE NAVIGATION */}
                          <div className="space-y-1.5">
                            <p className="text-[9px] font-black text-[var(--muted)] uppercase tracking-widest px-1">Quick Access</p>
                            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                              {[
                                { label: "TOP-UP", href: "/games", icon: <FiShoppingBag size={14} />, color: "#a855f7" },
                                { label: "SERVICES", href: "/services", icon: <FiGrid size={14} />, color: "#10b981" },
                                { label: "PRODUCTS", href: "/ourproducts", icon: <FiGlobe size={14} />, color: "#06b6d4" },
                              ].map((pill) => (
                                <Link
                                  key={pill.label}
                                  href={pill.href}
                                  onClick={() => setUserMenuOpen(false)}
                                  className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)]/40 hover:bg-[var(--foreground)]/[0.04] transition-all text-center group shadow-xs"
                                >
                                  <span style={{ color: pill.color }} className="group-hover:scale-110 transition-transform">
                                    {pill.icon}
                                  </span>
                                  <span className="text-[8px] font-black uppercase tracking-wider text-[var(--foreground)] truncate w-full">
                                    {pill.label}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>

                          {/* PUBLIC SUPPORT LINK */}
                          <div className="pt-1">
                            <Link
                              href="/dashboard/support"
                              onClick={() => setUserMenuOpen(false)}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--card)]/30 border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all group"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-6 h-6 rounded-lg bg-[var(--foreground)]/5 text-[var(--muted)] flex items-center justify-center group-hover:text-[var(--accent)] transition-colors">
                                  <FiMessageSquare size={14} />
                                </div>
                                <div>
                                  <p className="text-[10px] font-black uppercase tracking-wider text-[var(--foreground)]">SUPPORT</p>
                                  <p className="text-[8px] text-[var(--muted)] uppercase tracking-wider">GET HELP 24/7</p>
                                </div>
                              </div>
                              <FiChevronRight size={13} className="text-[var(--muted)] group-hover:text-[var(--accent)] transition-transform" />
                            </Link>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* ── FOOTER INFO TEXT ── */}
                    <div className="relative z-10 p-3 border-t border-[var(--border)] bg-[var(--card)]/20 flex-shrink-0 text-center space-y-1">
                      <p className="text-[9px] font-mono text-[var(--muted)]">
                        A Product from{" "}
                        <a href="https://bluebuff.in" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline font-bold hover:brightness-125">
                          bluebuff.in
                        </a>
                      </p>
                      <p className="text-[8px] font-sans text-[var(--muted)] opacity-60">
                        Crafted with love ❤️ by Tk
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

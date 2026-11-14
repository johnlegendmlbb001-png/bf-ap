"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet, DollarSign, List, ShoppingCart, Tag, Gift,
  Users, MessageSquare, Mail, Key, BarChart2, Settings,
  FileText, Menu, X, ChevronRight, Package
} from "lucide-react";
import { FiExternalLink } from "react-icons/fi";
import apiClient from "@/utils/apiClient";
import AuthGuard from "@/components/AuthGuard";
import dynamic from "next/dynamic";
import { useAuthStore } from "@/store/useAuthStore";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import { useTheme } from "@/hooks/useTheme";
import { getUsdRate, roundToCents } from "@/utils/currency";
import Spinner from "@/components/UI/Spinner";

const LoadingFallback = () => (
  <div className="space-y-4 max-w-4xl p-2 animate-pulse">
    <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
      <div className="space-y-2">
        <div className="h-5 w-44 bg-[var(--card)] rounded-md" />
        <div className="h-3 w-64 bg-[var(--card)]/60 rounded-md" />
      </div>
      <div className="h-8 w-24 bg-[var(--card)] rounded-lg" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-28 rounded-xl bg-[var(--card)] border border-[var(--border)]" />
      ))}
    </div>
  </div>
);

const UsersTab        = dynamic(() => import("@/components/admin/UsersTab"),         { loading: LoadingFallback });
const OrdersTab       = dynamic(() => import("@/components/admin/OrdersTab"),        { loading: LoadingFallback });
const PricingTab      = dynamic(() => import("@/components/admin/PricingTab"),       { loading: LoadingFallback });
const TransactionsTab = dynamic(() => import("@/components/admin/TransactionsTab"),  { loading: LoadingFallback });
const SupportQueriesTab = dynamic(() => import("@/components/admin/SupportQueriesTab"), { loading: LoadingFallback });
const StatsTab        = dynamic(() => import("@/components/admin/StatsTab"),         { loading: LoadingFallback });
const DashboardTab    = dynamic(() => import("@/components/admin/DashboardTab"),     { loading: LoadingFallback });
const SettingsTab     = dynamic(() => import("@/components/admin/SettingsTab"),      { loading: LoadingFallback });
const RedeemCodesTab  = dynamic(() => import("@/components/admin/RedeemCodesTab"),  { loading: LoadingFallback });
const ApiKeysTab      = dynamic(() => import("@/components/admin/ApiKeysTab"),       { loading: LoadingFallback });
const UsdtTab         = dynamic(() => import("@/components/admin/UsdtTab"),          { loading: LoadingFallback });
const PromotionalTab  = dynamic(() => import("@/components/admin/PromotionalTab"),  { loading: LoadingFallback });
const BlocklistTab    = dynamic(() => import("@/components/admin/BlocklistTab"),     { loading: LoadingFallback });
const ProductCatalogTab = dynamic(() => import("@/components/admin/ProductCatalogTab"), { loading: LoadingFallback });

const NAV_GROUPS = [
  {
    title: "Overview",
    items: [
      { id: "stats",        label: "Dashboard",    icon: BarChart2 },
    ]
  },
  {
    title: "Finance",
    items: [
      { id: "wallet",       label: "Wallet",       icon: Wallet },
      { id: "usdt",         label: "USDT",         icon: DollarSign },
      { id: "transactions", label: "Transactions", icon: List },
    ]
  },
  {
    title: "Store",
    items: [
      { id: "orders",       label: "Orders",          icon: ShoppingCart },
      { id: "pricing",      label: "Pricing",         icon: Tag },
      { id: "catalog",      label: "Product Catalog", icon: Package },
      { id: "redeem",       label: "Redeem Codes",    icon: Gift },
    ]
  },
  {
    title: "Users",
    items: [
      { id: "users",        label: "Users",        icon: Users },
      { id: "queries",      label: "Support",      icon: MessageSquare },
      { id: "promotional",  label: "Promotional",  icon: Mail },
      { id: "blocklist",    label: "Blocklist",    icon: FileText },
    ]
  },
  {
    title: "System",
    items: [
      { id: "api-keys",     label: "API Keys",     icon: Key },
      { id: "settings",     label: "Settings",     icon: Settings },
    ]
  }
];

const ALL_TABS = NAV_GROUPS.flatMap(g => g.items);

function getTabLabel(id) {
  return ALL_TABS.find(t => t.id === id)?.label ?? id;
}

export default function AdminPanelPage() {
  const theme = useTheme();
  const logoSrc = theme === "light" ? "/bb-api-logo-light.png" : "/bb-api-logo.png";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userDetails, token } = useAuthStore();

  const [isOwner, setIsOwner]       = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileOpen, setMobileOpen]   = useState(false);

  // Read tab from URL first, default to orders
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      const urlTab = new URLSearchParams(window.location.search).get("tab");
      if (urlTab && ALL_TABS.some(t => t.id === urlTab)) return urlTab;
    }
    return "orders";
  });

  const urlTab = searchParams?.get("tab");
  useEffect(() => {
    if (urlTab && ALL_TABS.some(t => t.id === urlTab)) {
      setActiveTab(urlTab);
    } else if (!urlTab) {
      setActiveTab("orders");
    }
  }, [urlTab]);

  useEffect(() => {
    try {
      sessionStorage.removeItem("ownerPanelTab");
    } catch {}
  }, []);

  const [providerBalances, setProviderBalances] = useState({ oneGame: null, smileOne: null, topzy: null });

  // Pricing state (lifted here so it survives tab switches)
  const [pricingType,   setPricingType]   = useState("user");
  const [slabs,         setSlabs]         = useState([{ min: 0, max: 100, percent: 0 }]);
  const [overrides,     setOverrides]     = useState([]);
  const [savingPricing, setSavingPricing] = useState(false);

  /* ── AUTH CHECK ── */
  useEffect(() => {
    const verify = async () => {
      // 1. Quick check from store (already hydrated)
      if (userDetails.userType === "owner") {
        setIsOwner(true);
        setAuthLoading(false);
        return;
      }
      // 2. Quick check from localStorage (set at login)
      const storedType = localStorage.getItem("userType");
      if (storedType === "owner") {
        setIsOwner(true);
        setAuthLoading(false);
        return;
      }
      // 3. Verify via API
      try {
        const t = token || localStorage.getItem("token");
        if (!t) { router.replace("/login"); return; }
        const res = await apiClient.get("/api/auth/me");
        if (res.data.success && res.data.user?.userType === "owner") {
          localStorage.setItem("userType", "owner");
          setIsOwner(true);
        } else {
          router.replace("/");
        }
      } catch {
        router.replace("/");
      } finally {
        setAuthLoading(false);
      }
    };
    verify();
  }, []);

  /* ── FETCH PROVIDER BALANCES ── */
  useEffect(() => {
    apiClient.get("/api/game/balance").then(res => {
      if (res.data.success) {
        setProviderBalances({
          oneGame:  res.data.providers?.oneGame?.balance  ?? null,
          smileOne: res.data.providers?.smileOne?.balance ?? null,
          topzy:    res.data.providers?.topzy?.balance    ?? null,
        });
      }
    }).catch(() => {});
  }, []);

  /* ── FETCH PRICING ── */
  const fetchPricing = async (type) => {
    try {
      const res  = await apiClient.get(`/api/admin/pricing?userType=${type}`);
      const d    = res.data;
      if (!d.success) return;
      const rate = getUsdRate();
      setSlabs(
        (d.data?.slabs || []).length
          ? d.data.slabs.map(s => ({ ...s, min: roundToCents(s.min / rate), max: roundToCents(s.max / rate) }))
          : [{ min: 0, max: 0, percent: 0 }]
      );
      setOverrides((d.data?.overrides || []).map(o => ({ ...o, fixedPrice: roundToCents(o.fixedPrice / rate) })));
    } catch {}
  };

  useEffect(() => {
    if (activeTab === "pricing") fetchPricing(pricingType);
  }, [activeTab, pricingType]);

  const savePricing = async () => {
    try {
      setSavingPricing(true);
      const rate = getUsdRate();
      const res  = await apiClient.patch("/api/admin/pricing", {
        userType: pricingType,
        slabs:    [...slabs].sort((a, b) => a.min - b.min).map(s => ({ ...s, min: roundToCents(s.min) * rate, max: roundToCents(s.max) * rate })),
        overrides: overrides.map(o => ({ ...o, fixedPrice: roundToCents(o.fixedPrice) * rate, useOverride: Boolean(o.useOverride) })),
      });
      alert(res.data.success ? "Pricing updated!" : res.data.message || "Failed");
    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    } finally {
      setSavingPricing(false);
    }
  };

  /* ── TAB SWITCH ── persist to URL ── */
  const switchTab = (id) => {
    setActiveTab(id);
    // Update URL without full navigation (no page reload)
    const params = new URLSearchParams(window.location.search);
    params.set("tab", id);
    window.history.replaceState(null, "", `?${params.toString()}`);
    setMobileOpen(false);
  };

  /* ── BALANCE DISPLAY HELPERS ── */
  const fmtBalance = (val, prefix = "$") => {
    if (val === null) return "—";
    const n = parseFloat(String(val).replace(/[^\d.-]/g, ""));
    return isNaN(n) ? String(val) : `${prefix}${n.toFixed(2)}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <Spinner size="lg" color="accent" />
      </div>
    );
  }
  if (!isOwner) return null;

  const SidebarContent = () => (
    <nav className="flex flex-col gap-5 py-4 px-3">
      {NAV_GROUPS.map(group => (
        <div key={group.title}>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]/60 px-2 mb-1">
            {group.title}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all w-full text-left ${
                    active
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"
                  }`}
                >
                  <Icon size={14} className="flex-shrink-0" />
                  <span>{tab.label}</span>
                  {active && <ChevronRight size={12} className="ml-auto opacity-60" />}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[var(--background)] flex flex-col -mt-16 -mb-24 md:-mb-0">

        {/* ── TOP HEADER ── */}
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 px-3 sm:px-5 py-2.5 bg-[var(--card)]/95 backdrop-blur-md border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 transition-colors"
            >
              <Menu size={18} className="text-[var(--foreground)]" />
            </button>

            <Link href="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity shrink-0">
              <Image
                key={logoSrc}
                src={logoSrc}
                alt="BlueBuff API"
                width={110}
                height={32}
                priority
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </Link>

            <div className="h-4 w-[1px] bg-[var(--border)] hidden sm:block" />

            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold text-[var(--foreground)] leading-tight">Owner Console</p>
                <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)]">
                  Admin
                </span>
              </div>
              <p className="text-[10px] text-[var(--muted)]">{getTabLabel(activeTab)}</p>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Provider balances */}
            <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
              <BalancePill label="1Game" value={fmtBalance(providerBalances.oneGame)} color="blue" />
              <BalancePill label="Smile One" value="Connected" color="purple" isStatus={true} />
              <BalancePill label="Topzy" value={fmtBalance(providerBalances.topzy)} color="emerald" />
            </div>

            <Link
              href="/"
              className="hidden sm:flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--accent)] px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--foreground)]/5 transition-all"
              title="Return to Main Store"
            >
              <span>Store</span>
              <FiExternalLink size={12} />
            </Link>

            <div className="hidden sm:flex items-center">
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">

          {/* ── DESKTOP SIDEBAR ── */}
          <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[var(--border)] bg-[var(--card)] overflow-y-auto">
            <SidebarContent />
          </aside>

          {/* ── MOBILE DRAWER ── */}
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-[100] lg:hidden">
                {/* Backdrop with smooth fade */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                  onClick={() => setMobileOpen(false)}
                />

                {/* Slide Drawer with smooth cubic-bezier physics */}
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 28, stiffness: 280, mass: 0.8 }}
                  className="absolute top-0 left-0 h-full w-72 max-w-[85vw] bg-[var(--card)] border-r border-[var(--border)] shadow-2xl flex flex-col z-10"
                >
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--card)]">
                    <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
                      <Image
                        key={logoSrc}
                        src={logoSrc}
                        alt="BlueBuff API"
                        width={100}
                        height={28}
                        priority
                        className="h-6 w-auto object-contain"
                      />
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--accent)]/15 text-[var(--accent)]">
                        Owner
                      </span>
                    </Link>
                    <button
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close menu"
                      className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)] active:scale-95 transition-all"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Drawer Nav with no-scrollbar to remove purple scrollbar thumb */}
                  <div className="flex-1 overflow-y-auto no-scrollbar">
                    <SidebarContent />

                    {/* Mobile Provider Balances inside drawer */}
                    <div className="px-4 py-3 border-t border-[var(--border)] sm:hidden flex flex-col gap-2">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]/60 px-1">
                        Provider Balances
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        <BalancePill label="1Game" value={fmtBalance(providerBalances.oneGame)} color="blue" />
                        <BalancePill label="Smile One" value="Connected" color="purple" isStatus={true} />
                        <BalancePill label="Topzy" value={fmtBalance(providerBalances.topzy)} color="emerald" />
                      </div>
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div className="p-3 border-t border-[var(--border)] flex items-center justify-between bg-[var(--background)]/50">
                    <Link
                      href="/"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                    >
                      <FiExternalLink size={13} />
                      <span>Visit Store</span>
                    </Link>
                    <ThemeToggle />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* ── MAIN CONTENT ── */}
          <main className="flex-1 overflow-y-auto p-3 sm:p-5">
            {activeTab === "stats"        && <DashboardTab />}
            {activeTab === "wallet"       && <StatsTab />}
            {activeTab === "usdt"         && <UsdtTab />}
            {activeTab === "transactions" && <TransactionsTab />}
            {activeTab === "orders"       && <OrdersTab />}
            {activeTab === "pricing"      && (
              <PricingTab
                pricingType={pricingType} setPricingType={setPricingType}
                slabs={slabs}             setSlabs={setSlabs}
                overrides={overrides}     setOverrides={setOverrides}
                savingPricing={savingPricing} onSave={savePricing}
              />
            )}
            {activeTab === "catalog"      && <ProductCatalogTab />}
            {activeTab === "redeem"       && <RedeemCodesTab />}
            {activeTab === "users"        && <UsersTab />}
            {activeTab === "queries"      && <SupportQueriesTab />}
            {activeTab === "promotional"  && <PromotionalTab />}
            {activeTab === "blocklist"    && <BlocklistTab />}
            {activeTab === "api-keys"     && <ApiKeysTab />}
            {activeTab === "settings"     && <SettingsTab />}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

function BalancePill({ label, value, color, isStatus }) {
  const colors = {
    blue:    "bg-blue-500/10 border-blue-500/20 text-blue-400",
    purple:  "bg-purple-500/10 border-purple-500/20 text-purple-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  };
  return (
    <div className={`flex items-center justify-between sm:justify-start gap-2 px-2.5 py-1 rounded-lg border text-[11px] sm:text-[10px] font-medium ${colors[color] || colors.blue}`}>
      <span className="opacity-80 font-medium">{label}</span>
      <span className="font-mono font-semibold text-[var(--foreground)] flex items-center gap-1">
        {isStatus && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
        {value}
      </span>
    </div>
  );
}

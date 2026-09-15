"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Wallet, DollarSign, List, ShoppingCart, Tag, Gift,
  Users, MessageSquare, Mail, Key, BarChart2, Settings,
  FileText, Menu, X, ChevronRight
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import AuthGuard from "@/components/AuthGuard";
import dynamic from "next/dynamic";
import { useAuthStore } from "@/store/useAuthStore";

const LoadingFallback = () => (
  <div className="p-12 flex justify-center items-center text-sm text-[var(--muted)] animate-pulse">
    Loading...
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
      { id: "orders",       label: "Orders",       icon: ShoppingCart },
      { id: "pricing",      label: "Pricing",      icon: Tag },
      { id: "redeem",       label: "Redeem Codes", icon: Gift },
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

const SESSION_KEY = "ownerPanelTab";

export default function AdminPanelPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userDetails, token } = useAuthStore();

  const [isOwner, setIsOwner]       = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [mobileOpen, setMobileOpen]   = useState(false);

  // Read tab from URL first, then sessionStorage fallback, then default
  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      const urlTab = new URLSearchParams(window.location.search).get("tab");
      if (urlTab && ALL_TABS.some(t => t.id === urlTab)) return urlTab;
      return sessionStorage.getItem(SESSION_KEY) || "stats";
    }
    return "stats";
  });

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
      const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
      setSlabs(
        (d.data?.slabs || []).length
          ? d.data.slabs.map(s => ({ ...s, min: +(s.min / rate).toFixed(2), max: +(s.max / rate).toFixed(2) }))
          : [{ min: 0, max: 0, percent: 0 }]
      );
      setOverrides((d.data?.overrides || []).map(o => ({ ...o, fixedPrice: +(o.fixedPrice / rate).toFixed(2) })));
    } catch {}
  };

  useEffect(() => {
    if (activeTab === "pricing") fetchPricing(pricingType);
  }, [activeTab, pricingType]);

  const savePricing = async () => {
    try {
      setSavingPricing(true);
      const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
      const res  = await apiClient.patch("/api/admin/pricing", {
        userType: pricingType,
        slabs:    [...slabs].sort((a, b) => a.min - b.min).map(s => ({ ...s, min: Math.round(s.min * rate), max: Math.round(s.max * rate) })),
        overrides: overrides.map(o => ({ ...o, fixedPrice: Math.round(o.fixedPrice * rate), useOverride: Boolean(o.useOverride) })),
      });
      alert(res.data.success ? "Pricing updated!" : res.data.message || "Failed");
    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    } finally {
      setSavingPricing(false);
    }
  };

  /* ── TAB SWITCH ── persist to URL + sessionStorage ── */
  const switchTab = (id) => {
    setActiveTab(id);
    sessionStorage.setItem(SESSION_KEY, id);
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
        <div className="w-8 h-8 border-[3px] border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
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
      <div className="min-h-screen bg-[var(--background)] flex flex-col">

        {/* ── TOP HEADER ── */}
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 px-3 sm:px-5 py-2.5 bg-[var(--card)] border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 transition-colors"
            >
              <Menu size={18} className="text-[var(--foreground)]" />
            </button>
            <div>
              <p className="text-xs font-semibold text-[var(--foreground)]">Owner Panel</p>
              <p className="text-[10px] text-[var(--muted)]">{getTabLabel(activeTab)}</p>
            </div>
          </div>

          {/* Provider balances */}
          <div className="hidden sm:flex items-center gap-1.5 flex-wrap">
            <BalancePill label="1Game"    value={fmtBalance(providerBalances.oneGame)}  color="blue" />
            <BalancePill label="Smile"    value={fmtBalance(providerBalances.smileOne, "")} color="purple" />
            <BalancePill label="Topzy"    value={fmtBalance(providerBalances.topzy, "₹")} color="emerald" />
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">

          {/* ── DESKTOP SIDEBAR ── */}
          <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[var(--border)] bg-[var(--card)] overflow-y-auto">
            <SidebarContent />
          </aside>

          {/* ── MOBILE DRAWER ── */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
              <div className="absolute top-0 left-0 h-full w-64 bg-[var(--card)] border-r border-[var(--border)] shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
                  <span className="text-sm font-semibold text-[var(--foreground)]">Menu</span>
                  <button onClick={() => setMobileOpen(false)} className="p-1 rounded-md hover:bg-[var(--foreground)]/5">
                    <X size={16} className="text-[var(--muted)]" />
                  </button>
                </div>
                <SidebarContent />
              </div>
            </div>
          )}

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

function BalancePill({ label, value, color }) {
  const colors = {
    blue:    "bg-blue-500/10 border-blue-500/20 text-blue-400",
    purple:  "bg-purple-500/10 border-purple-500/20 text-purple-400",
    emerald: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  };
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-medium ${colors[color]}`}>
      <span className="hidden sm:inline opacity-70">{label}</span>
      <span className="font-mono font-semibold text-[var(--foreground)]">{value}</span>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Wallet, DollarSign, List, ShoppingCart, Tag, Gift, Users, MessageSquare, Mail, Image, Key, BarChart2, Settings, FileText
} from "lucide-react";
import apiClient from "@/utils/apiClient";

import AuthGuard from "@/components/AuthGuard";
import dynamic from "next/dynamic";
import { formatPrice } from "@/utils/currency";

const LoadingFallback = () => <div className="p-10 flex justify-center items-center text-sm text-neutral-500 animate-pulse">Loading module...</div>;

const UsersTab = dynamic(() => import("@/components/admin/UsersTab"), { loading: LoadingFallback });
const OrdersTab = dynamic(() => import("@/components/admin/OrdersTab"), { loading: LoadingFallback });
const PricingTab = dynamic(() => import("@/components/admin/PricingTab"), { loading: LoadingFallback });
const TransactionsTab = dynamic(() => import("@/components/admin/TransactionsTab"), { loading: LoadingFallback });
const SupportQueriesTab = dynamic(() => import("@/components/admin/SupportQueriesTab"), { loading: LoadingFallback });
const StatsTab = dynamic(() => import("@/components/admin/StatsTab"), { loading: LoadingFallback });
const DashboardTab = dynamic(() => import("@/components/admin/DashboardTab"), { loading: LoadingFallback });
const SettingsTab = dynamic(() => import("@/components/admin/SettingsTab"), { loading: LoadingFallback });
const RedeemCodesTab = dynamic(() => import("@/components/admin/RedeemCodesTab"), { loading: LoadingFallback });
const ApiKeysTab = dynamic(() => import("@/components/admin/ApiKeysTab"), { loading: LoadingFallback });
const UsdtTab = dynamic(() => import("@/components/admin/UsdtTab"), { loading: LoadingFallback });
const PromotionalTab = dynamic(() => import("@/components/admin/PromotionalTab"), { loading: LoadingFallback });
const BlocklistTab = dynamic(() => import("@/components/admin/BlocklistTab"), { loading: LoadingFallback });




const SIDEBAR_CATEGORIES = [
  {
    title: "Finance & Payments",
    items: [
      { id: "wallet", label: "Wallet", icon: <Wallet /> },
      { id: "usdt", label: "USDT", icon: <DollarSign /> },
      { id: "transactions", label: "Transactions", icon: <List /> },
    ]
  },
  {
    title: "Store Management",
    items: [
      { id: "orders", label: "Orders", icon: <ShoppingCart /> },
      { id: "pricing", label: "Pricing", icon: <Tag /> },
      { id: "redeem", label: "Redeem", icon: <Gift /> },
    ]
  },
  {
    title: "Users & Support",
    items: [
      { id: "users", label: "Users", icon: <Users /> },
      { id: "queries", label: "Queries", icon: <MessageSquare /> },
      { id: "promotional", label: "Promotional", icon: <Mail /> },
      { id: "blocklist", label: "Blocklist", icon: <FileText /> },
    ]
  },
  {
    title: "System & Setup",
    items: [
      { id: "api-keys", label: "API Keys", icon: <Key /> },
      { id: "stats", label: "Stats", icon: <BarChart2 /> },
      { id: "settings", label: "Settings", icon: <Settings /> },
    ]
  }
];

export default function AdminPanalPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("stats");
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("userType");
    if (role === "owner") {
      setIsOwner(true);
      setLoading(false);
    } else {
      // For extra security, verify with API
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      apiClient.get("/api/auth/me")
        .then(res => {
          const data = res.data;
          if (data.success && data.user?.userType === "owner") {
            setIsOwner(true);
            localStorage.setItem("userType", "owner");
          } else {
            router.push("/");
          }
        })
        .catch(() => router.push("/"))
        .finally(() => setLoading(false));
    }
  }, []);

  const [queries, setQueries] = useState([]);

  const [balance, setBalance] = useState(null);
  const [providerBalances, setProviderBalances] = useState({
    oneGame: null,
    smileOne: null,
    topzy: null,
  });


  /* ================= TABLE CONTROLS ================= */
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  /* ================= PRICING STATE ================= */
  const [pricingType, setPricingType] = useState("user");
  const [slabs, setSlabs] = useState([{ min: 0, max: 100, percent: 0 }]);
  const [overrides, setOverrides] = useState([]);
  const [savingPricing, setSavingPricing] = useState(false);

  /* ================= HELPERS ================= */
  const normalizeSlabs = (list) =>
    [...list].sort((a, b) => a.min - b.min);

  const resetControls = () => {
    setSearch("");
    setPage(1);
  };


  /* ================= FETCH BALANCE ================= */
  const fetchBalance = async () => {
    try {
      const res = await apiClient.get("/api/game/balance");
      const data = res.data;
      if (data.success) {
        if (data.providers) {
          setProviderBalances({
            oneGame: data.providers.oneGame?.balance ?? null,
            smileOne: data.providers.smileOne?.balance ?? null,
            topzy: data.providers.topzy?.balance ?? null,
          });
        }
        setBalance(data?.balance?.data?.balance ?? data.balance);
      }
    } catch (err) {
      console.error("Balance fetch failed", err);
    }
  };




  /* ================= FETCH PRICING ================= */
  const fetchPricing = async (type) => {
    const res = await apiClient.get(`/api/admin/pricing?userType=${type}`);
    const data = res.data;

    if (data.success) {
      const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
      const convertedSlabs = (data.data?.slabs || []).map(s => ({
        ...s,
        min: Number((s.min / rate).toFixed(2)),
        max: Number((s.max / rate).toFixed(2))
      }));
      const convertedOverrides = (data.data?.overrides || []).map(o => ({
        ...o,
        fixedPrice: Number((o.fixedPrice / rate).toFixed(2))
      }));

      setSlabs(
        convertedSlabs.length
          ? convertedSlabs
          : [{ min: 0, max: 0, percent: 0 }]
      );
      setOverrides(convertedOverrides);
    }

  };

  /* ================= SAVE PRICING ================= */
  const savePricing = async () => {
    try {
      setSavingPricing(true);

        const rate = Number(process.env.NEXT_PUBLIC_USD_RATE) || 98;
        const res = await apiClient.patch("/api/admin/pricing", {
          userType: pricingType,
          slabs: normalizeSlabs(slabs).map(s => ({
            ...s,
            min: Math.round(s.min * rate),
            max: Math.round(s.max * rate)
          })),
          overrides: overrides.map(o => ({
            ...o,
            fixedPrice: Math.round(o.fixedPrice * rate),
            useOverride: Boolean(o.useOverride)
          })),
        });


        if (res.data.success) {
          alert("Pricing updated successfully");
        } else {
          alert(res.data.message || "Failed");
        }
    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    } finally {
      setSavingPricing(false);
    }
  };



  /* ================= EFFECTS ================= */
  useEffect(() => {
    fetchBalance();
  }, []);

  useEffect(() => {
    resetControls();
  }, [activeTab]);


  useEffect(() => {
    if (activeTab === "pricing") fetchPricing(pricingType);
  }, [activeTab, pricingType, page, search]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isOwner) return null;

  return (
    <AuthGuard>
      <section className="min-h-screen bg-[var(--background)] px-2 sm:px-4 py-3">
        <div className="w-full mx-auto">
          {/* COMPACT HEADER ROW WITH PROVIDER BALANCES */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 bg-[var(--card)] py-2 px-3 sm:px-4 rounded-xl border border-[var(--border)] relative overflow-hidden shadow-sm">
            {/* Bottom accent bar */}
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500" />
            
            {/* Left side: Admin Panel Info */}
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 opacity-70">
                <h1 className="text-[9px] font-bold tracking-widest text-[var(--foreground)] uppercase">
                  Owner Panel
                </h1>
                <span className="h-1 w-1 rounded-full bg-[var(--accent)] shrink-0" />
              </div>
              <p className="text-[9.5px] font-black text-[var(--muted)] uppercase tracking-wider">
                API Balances
              </p>
            </div>

            {/* Middle/Right: Provider Balances Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {/* 1Game Balance */}
              <div className="flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                <div className="flex flex-col leading-tight">
                  <span className="text-[7.5px] font-black uppercase tracking-wider text-blue-400">1Game</span>
                  <span className="text-[11px] sm:text-xs font-black font-mono text-[var(--foreground)] tracking-tight">
                    {providerBalances.oneGame !== null
                      ? (() => {
                          const num = parseFloat(String(providerBalances.oneGame).replace(/[^\d.-]/g, ""));
                          return isNaN(num) ? String(providerBalances.oneGame) : `$${num.toFixed(2)}`;
                        })()
                      : (balance !== null
                          ? (() => {
                              const num = parseFloat(String(balance).replace(/[^\d.-]/g, ""));
                              return isNaN(num) ? String(balance) : `$${num.toFixed(2)}`;
                            })()
                          : "—")}
                  </span>
                </div>
              </div>

              {/* Smile One Balance */}
              <div className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                <div className="flex flex-col leading-tight">
                  <span className="text-[7.5px] font-black uppercase tracking-wider text-purple-400">Smile One</span>
                  <span className="text-[11px] sm:text-xs font-black font-mono text-[var(--foreground)] tracking-tight">
                    {providerBalances.smileOne !== null
                      ? (() => {
                          const num = parseFloat(String(providerBalances.smileOne).replace(/[^\d.-]/g, ""));
                          return isNaN(num) ? String(providerBalances.smileOne) : num.toLocaleString();
                        })()
                      : "—"}
                  </span>
                </div>
              </div>

              {/* Topzy Balance */}
              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <div className="flex flex-col leading-tight">
                  <span className="text-[7.5px] font-black uppercase tracking-wider text-emerald-400">Topzy</span>
                  <span className="text-[11px] sm:text-xs font-black font-mono text-[var(--foreground)] tracking-tight">
                    {providerBalances.topzy !== null
                      ? (() => {
                          const num = parseFloat(String(providerBalances.topzy).replace(/[^\d.-]/g, ""));
                          return isNaN(num) ? String(providerBalances.topzy) : `₹${num.toFixed(2)}`;
                        })()
                      : "—"}
                  </span>
                </div>
              </div>

              {/* Hamburger Menu */}
              <div className="flex items-center pl-1">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="p-1.5 rounded-lg bg-[var(--foreground)]/[0.05] hover:bg-[var(--foreground)]/[0.1] transition-colors"
                  aria-label="Open menu"
                >
                  <Menu size={16} className="text-[var(--foreground)]" />
                </button>
              </div>
            </div>
          </div>

          {/* OVERLAY & SIDEBAR */}
          <div 
            className={`fixed inset-0 z-[99999] transition-opacity duration-300 ${
              isSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />

            {/* Sidebar */}
            <div 
              className={`absolute top-0 right-0 h-full w-[80%] max-w-[320px] bg-[var(--card)] border-l border-[var(--border)] shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${
                isSidebarOpen ? "translate-x-0" : "translate-x-full"
              }`}
            >
              <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
                <h3 className="font-extrabold text-[var(--foreground)]">Admin Menu</h3>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 rounded-md text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/[0.05] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-4">
                {SIDEBAR_CATEGORIES.map((category) => (
                  <div key={category.title} className="flex flex-col gap-1">
                    <h4 className="text-[9px] font-black uppercase tracking-widest text-[var(--muted)] px-3 mb-0.5">
                      {category.title}
                    </h4>
                    {category.items.map((tab) => {
                      const isActive = activeTab === tab.id;

                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setActiveTab(tab.id);
                            setIsSidebarOpen(false);
                          }}
                          className={`
                            w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 uppercase tracking-wider
                            ${isActive
                              ? "bg-[var(--accent)] text-white shadow-md shadow-[var(--accent)]/25"
                              : "text-[var(--muted)] hover:bg-[var(--foreground)]/[0.03] hover:text-[var(--foreground)]"
                            }
                          `}
                        >
                          <span className={`text-base ${isActive ? "text-white" : "text-[var(--accent)]"}`}>{tab.icon}</span>
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>






          {/* TAB CONTENT RENDERING */}
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-3 sm:p-6">
            {activeTab === "wallet" && <StatsTab />}
            {activeTab === "usdt" && <UsdtTab />}
            {activeTab === "redeem" && <RedeemCodesTab />}
            {activeTab === "users" && (
              <UsersTab />
            )}

            {activeTab === "api-keys" && (
              <ApiKeysTab />
            )}

            {activeTab === "promotional" && (
              <PromotionalTab />
            )}

            {activeTab === "orders" && (
              <OrdersTab

              />
            )}

            {activeTab === "transactions" && (
              <TransactionsTab />
            )}

            {activeTab === "queries" && (
              <SupportQueriesTab

              />
            )}
            
            {activeTab === "blocklist" && (
              <BlocklistTab />
            )}


            {activeTab === "pricing" && (
              <PricingTab
                pricingType={pricingType}
                setPricingType={setPricingType}
                slabs={slabs}
                setSlabs={setSlabs}
                overrides={overrides}
                setOverrides={setOverrides}
                savingPricing={savingPricing}
                onSave={savePricing}
              />
            )}
            {activeTab === "stats" && (
              <DashboardTab />
            )}
            {activeTab === "settings" && (
              <SettingsTab />
            )}
          </div>


        </div>
      </section>
    </AuthGuard>
  );
}

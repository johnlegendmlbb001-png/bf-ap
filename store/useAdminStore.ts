import { create } from "zustand";
import apiClient from "@/utils/apiClient";

/* ---------------- TYPES ---------------- */

export interface DashboardMetrics {
  walletTotalUsers: number;
  totalRevenue: number;
  totalOrders: number;
  failedOrders: number;
  pendingOrders: number;
  successRate: number;
  aov: number;
  peakHour: number | null;
  peakHourInfo: any;
  hourlyTraffic: any[];
  topCustomers: any[];
  topProducts: any[];
  highestSoldItem: any;
  paymentMethods: any[];
  topGames: any[];
}

export interface ProviderBalances {
  oneGame: number | null;
  smileOne: number | null;
  topzy: number | null;
}

export interface OrderFilters {
  status: string;
  gameSlug: string;
  from: string;
  to: string;
}

export interface AdminStore {
  /* -------- DASHBOARD STATE -------- */
  dashboardData: DashboardMetrics | null;
  dashboardTimeframe: number | "all";
  dashboardDateRange: { from: string; to: string };
  dashboardLoading: boolean;
  dashboardRefreshing: boolean;
  dashboardLastUpdated: Date | null;
  apiBalance: number | null;
  providerBalances: ProviderBalances;

  setDashboardTimeframe: (timeframe: number | "all") => void;
  setDashboardDateRange: (range: { from: string; to: string }) => void;
  fetchDashboardData: (forceRefresh?: boolean) => Promise<void>;
  fetchProviderBalances: (forceRefresh?: boolean) => Promise<void>;

  /* -------- ORDERS TAB STATE -------- */
  orders: any[];
  ordersLoading: boolean;
  ordersUpdating: boolean;
  ordersPage: number;
  ordersSearch: string;
  ordersFilters: OrderFilters;
  ordersStats: { count: number; value: number };
  ordersPagination: { page: number; totalPages: number; total: number };
  ordersLastFetched: number | null;

  setOrdersPage: (page: number) => void;
  setOrdersSearch: (search: string) => void;
  setOrdersFilters: (filters: Partial<OrderFilters> | ((prev: OrderFilters) => OrderFilters)) => void;
  resetOrdersFilters: () => void;
  fetchOrdersList: (forceRefresh?: boolean) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string) => Promise<{ success: boolean; message?: string }>;

  /* -------- CATALOG TAB STATE -------- */
  catalogActiveSubTab: "stock" | "routing";
  catalogStockViewMode: "by_game" | "out_of_stock_games" | "out_of_stock_items";
  catalogSelectedGameSlug: string;
  catalogGames: any[];
  catalogItemsByGame: Record<string, any[]>;
  catalogDisabledKeys: string[];
  catalogDisabledGameSlugs: string[];
  catalogSettings: any | null;
  setCatalogActiveSubTab: (subTab: "stock" | "routing") => void;
  setCatalogStockViewMode: (mode: "by_game" | "out_of_stock_games" | "out_of_stock_items") => void;
  setCatalogSelectedGameSlug: (slug: string) => void;
  setCatalogGames: (games: any[]) => void;
  setCatalogItemsForGame: (gameSlug: string, items: any[]) => void;
  setCatalogDisabledData: (keys: string[], games: string[]) => void;
  setCatalogSettings: (settings: any) => void;
}

export const useAdminStore = create<AdminStore>((set, get) => ({
  /* -------- DASHBOARD STATE -------- */
  dashboardData: null,
  dashboardTimeframe: 1,
  dashboardDateRange: { from: "", to: "" },
  dashboardLoading: false,
  dashboardRefreshing: false,
  dashboardLastUpdated: null,
  apiBalance: null,
  providerBalances: {
    oneGame: null,
    smileOne: null,
    topzy: null,
  },

  setDashboardTimeframe: (timeframe) => {
    set({ dashboardTimeframe: timeframe, dashboardDateRange: { from: "", to: "" } });
    get().fetchDashboardData(true);
  },

  setDashboardDateRange: (range) => {
    set({ dashboardDateRange: range });
    get().fetchDashboardData(true);
  },

  fetchDashboardData: async (forceRefresh = false) => {
    const { dashboardData, dashboardTimeframe, dashboardDateRange, dashboardRefreshing, dashboardLoading } = get();

    if (dashboardRefreshing) return;

    const hasCache = Boolean(dashboardData);
    if (!hasCache) {
      set({ dashboardLoading: true });
    } else {
      set({ dashboardRefreshing: true });
    }

    try {
      let dashboardUrl = "/api/admin/dashboard";
      if (dashboardDateRange.from || dashboardDateRange.to) {
        const params = new URLSearchParams();
        if (dashboardDateRange.from) params.set("from", dashboardDateRange.from);
        if (dashboardDateRange.to) params.set("to", dashboardDateRange.to);
        dashboardUrl += `?${params.toString()}`;
      } else {
        dashboardUrl += `?days=${dashboardTimeframe}`;
      }

      const needBalance = forceRefresh || (get().providerBalances.oneGame === null && get().providerBalances.topzy === null);
      const [statsRes, balanceRes] = await Promise.all([
        apiClient.get(dashboardUrl),
        needBalance ? apiClient.get("/api/game/balance") : Promise.resolve(null),
      ]);

      const updates: Partial<AdminStore> = {
        dashboardLastUpdated: new Date(),
      };

      if (statsRes.data?.success) {
        updates.dashboardData = statsRes.data.data;
      }

      if (balanceRes?.data?.success) {
        if (balanceRes.data?.providers) {
          updates.providerBalances = {
            oneGame: balanceRes.data.providers.oneGame?.balance ?? null,
            smileOne: balanceRes.data.providers.smileOne?.balance ?? null,
            topzy: balanceRes.data.providers.topzy?.balance ?? null,
          };
        }
        updates.apiBalance = balanceRes.data?.balance?.data?.balance ?? balanceRes.data.balance;
      }

      set({ ...updates, dashboardLoading: false, dashboardRefreshing: false });
    } catch (err) {
      console.error("Dashboard fetch failed in useAdminStore", err);
      set({ dashboardLoading: false, dashboardRefreshing: false });
    }
  },

  fetchProviderBalances: async (forceRefresh = false) => {
    const { providerBalances } = get();
    const hasCached = providerBalances.oneGame !== null || providerBalances.topzy !== null;
    if (hasCached && !forceRefresh) return;

    try {
      const balanceRes = await apiClient.get("/api/game/balance");
      if (balanceRes.data?.success) {
        const updates: Partial<AdminStore> = {};
        if (balanceRes.data?.providers) {
          updates.providerBalances = {
            oneGame: balanceRes.data.providers.oneGame?.balance ?? null,
            smileOne: balanceRes.data.providers.smileOne?.balance ?? null,
            topzy: balanceRes.data.providers.topzy?.balance ?? null,
          };
        }
        updates.apiBalance = balanceRes.data?.balance?.data?.balance ?? balanceRes.data.balance;
        set(updates);
      }
    } catch (err) {
      console.error("Provider balance fetch failed in useAdminStore", err);
    }
  },

  /* -------- ORDERS TAB STATE -------- */
  orders: [],
  ordersLoading: false,
  ordersUpdating: false,
  ordersPage: 1,
  ordersSearch: "",
  ordersFilters: {
    status: "",
    gameSlug: "",
    from: "",
    to: "",
  },
  ordersStats: { count: 0, value: 0 },
  ordersPagination: { page: 1, totalPages: 1, total: 0 },
  ordersLastFetched: null,

  setOrdersPage: (page) => {
    set({ ordersPage: page });
    get().fetchOrdersList(true);
  },

  setOrdersSearch: (search) => {
    set({ ordersSearch: search, ordersPage: 1 });
  },

  setOrdersFilters: (updater) => {
    set((state) => ({
      ordersFilters: typeof updater === "function" ? updater(state.ordersFilters) : { ...state.ordersFilters, ...updater },
      ordersPage: 1,
    }));
    get().fetchOrdersList(true);
  },

  resetOrdersFilters: () => {
    set({
      ordersFilters: { status: "", gameSlug: "", from: "", to: "" },
      ordersPage: 1,
    });
    get().fetchOrdersList(true);
  },

  fetchOrdersList: async (forceRefresh = false) => {
    const { orders, ordersPage, ordersSearch, ordersFilters } = get();

    // If no cached orders or force refresh, indicate loading
    const hasCache = orders.length > 0;
    if (!hasCache || forceRefresh) {
      set({ ordersLoading: true });
    }

    try {
      const params = new URLSearchParams({
        page: String(ordersPage),
        limit: "20",
        ...(ordersSearch && { search: ordersSearch }),
        ...(ordersFilters.status && { status: ordersFilters.status }),
        ...(ordersFilters.gameSlug && { gameSlug: ordersFilters.gameSlug }),
        ...(ordersFilters.from && { from: ordersFilters.from }),
        ...(ordersFilters.to && { to: ordersFilters.to }),
      });

      const res = await apiClient.get(`/api/admin/orders/data?${params.toString()}`);
      const data = res.data;

      set({
        orders: data?.data || [],
        ordersPagination: data?.pagination || { total: 0, page: 1, totalPages: 1 },
        ordersStats: {
          count: data?.summary?.count ?? data?.pagination?.total ?? 0,
          value: data?.summary?.value ?? data?.totalValue ?? 0,
        },
        ordersLastFetched: Date.now(),
        ordersLoading: false,
      });
    } catch (err) {
      console.error("Fetch orders list failed in useAdminStore", err);
      set({ ordersLoading: false });
    }
  },

  updateOrderStatus: async (orderId, status) => {
    set({ ordersUpdating: true });
    try {
      const res = await apiClient.patch("/api/admin/orders", { orderId, status });
      if (res.status === 200 || res.status === 201 || res.data?.success) {
        // Optimistically update order in state
        set((state) => ({
          orders: state.orders.map((o) =>
            o.orderId === orderId || o._id === orderId ? { ...o, status } : o
          ),
          ordersUpdating: false,
        }));
        // Background refresh to update stats/totals
        get().fetchOrdersList(false);
        return { success: true };
      }
      set({ ordersUpdating: false });
      return { success: false, message: res.data?.message || "Failed to update order" };
    } catch (err: any) {
      console.error("Status update error", err);
      const msg = err.response?.data?.message || "Failed to update order status";
      set({ ordersUpdating: false });
      return { success: false, message: msg };
    }
  },

  /* -------- CATALOG TAB STATE -------- */
  catalogActiveSubTab: "stock",
  catalogStockViewMode: "by_game",
  catalogSelectedGameSlug: "",
  catalogGames: [],
  catalogItemsByGame: {},
  catalogDisabledKeys: [],
  catalogDisabledGameSlugs: [],
  catalogSettings: null,
  setCatalogActiveSubTab: (subTab) => set({ catalogActiveSubTab: subTab }),
  setCatalogStockViewMode: (mode) => set({ catalogStockViewMode: mode }),
  setCatalogSelectedGameSlug: (slug) => set({ catalogSelectedGameSlug: slug }),
  setCatalogGames: (games) => set({ catalogGames: games }),
  setCatalogItemsForGame: (gameSlug, items) =>
    set((state) => ({
      catalogItemsByGame: { ...state.catalogItemsByGame, [gameSlug]: items },
    })),
  setCatalogDisabledData: (keys, games) =>
    set({ catalogDisabledKeys: keys, catalogDisabledGameSlugs: games }),
  setCatalogSettings: (settings) => set({ catalogSettings: settings }),
}));

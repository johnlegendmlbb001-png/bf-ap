"use client";

import { useEffect, useState, useRef } from "react";
import {
  RefreshCcw, User, ShieldAlert,
  Activity, X, ChevronDown, Crown, ChevronRight
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";
import AdminPagination from "@/components/admin/common/AdminPagination";
import AdminSearchInput from "@/components/admin/common/AdminSearchInput";
import { formatDate, formatTime, formatDateTime } from "@/utils/dateTime";
import { ADMIN_ACTIONS, ADMIN_COLUMNS } from "@/utils/strings";

const ALLOWED_TAGS = ["premium", "rare", "new", "loyal", "vip", "special"];

const TAG_COLORS = {
  premium: "bg-amber-500/10 text-amber-600", vip: "bg-amber-500/10 text-amber-600",
  rare: "bg-indigo-500/10 text-indigo-600",  special: "bg-indigo-500/10 text-indigo-600",
  new: "bg-emerald-500/10 text-emerald-600", loyal: "bg-rose-500/10 text-rose-600",
};
const tagColor = (t) => TAG_COLORS[t?.toLowerCase()] || "bg-[var(--foreground)]/5 text-[var(--muted)]";

const ROLE_STYLES = {
  owner:  "bg-rose-500/10 text-rose-500",
  admin:  "bg-[var(--accent)]/10 text-[var(--accent)]",
  member: "bg-amber-500/10 text-amber-500",
  user:   "bg-[var(--foreground)]/5 text-[var(--muted)]",
};

export default function UsersTab() {
  const [users,         setUsers]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [updatingUserId,setUpdatingUserId]= useState(null);
  const [selectedUser,  setSelectedUser]  = useState(null);
  const [activeStats,   setActiveStats]   = useState({ day: 0 });
  const [newStats,      setNewStats]      = useState({ day: 0 });
  const [page,          setPage]          = useState(1);
  const [search,        setSearch]        = useState("");
  const [filters,       setFilters]       = useState({ userType: "", from: "", to: "" });
  const [sortBy,        setSortBy]        = useState("lastLogin");
  const [order,         setOrder]         = useState("desc");
  const [showFilters,   setShowFilters]   = useState(false);
  const [pagination,    setPagination]    = useState({ total: 0, page: 1, totalPages: 1 });

  useEffect(() => { fetchUsersStats(); }, []);
  useEffect(() => { fetchUsersList(); }, [page, search, filters, sortBy, order]);

  const fetchUsersStats = async () => {
    try {
      const res = await apiClient.get("/api/admin/users");
      if (res.data.success) {
        setActiveStats(res.data.activeStats || { day: 0 });
        setNewStats(res.data.newStats || { day: 0 });
        setPagination(p => ({ ...p, total: res.data.total }));
      }
    } catch {}
  };

  const fetchUsersList = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page, limit: 50, search, sortBy, order,
        ...(filters.userType && { userType: filters.userType }),
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
      });
      const res = await apiClient.get(`/api/admin/users/data?${params}`);
      setUsers(res.data?.data || []);
      setPagination(res.data?.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch { setUsers([]); }
    finally { setLoading(false); }
  };

  const handleSort = (field) => {
    if (sortBy === field) setOrder(o => o === "asc" ? "desc" : "asc");
    else { setSortBy(field); setOrder("desc"); }
    setPage(1);
  };

  const changeUserRole = async (userId, newUserType) => {
    try {
      setUpdatingUserId(userId);
      await apiClient.patch("/api/admin/users/change-role", { userId, newUserType });
      fetchUsersList();
    } finally { setUpdatingUserId(null); }
  };

  const handleUpdateTags = async (userId, tags) => {
    try {
      setUpdatingUserId(userId);
      const res = await apiClient.post("/api/admin/users/tags", { userId, tags });
      if (res.data.success) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, tags: res.data.tags } : u));
        if (selectedUser?._id === userId) setSelectedUser(p => ({ ...p, tags: res.data.tags }));
      }
    } finally { setUpdatingUserId(null); }
  };

  const addTag    = (u, tag) => handleUpdateTags(u._id, [tag]);
  const removeTag = (u, tag) => handleUpdateTags(u._id, (u.tags || []).filter(t => t !== tag));

  const SortTh = ({ field, label }) => (
    <th
      className="px-4 py-3 font-medium text-[var(--muted)] cursor-pointer hover:text-[var(--foreground)] select-none whitespace-nowrap"
      onClick={() => handleSort(field)}
    >
      {label} {sortBy === field && (order === "asc" ? "↑" : "↓")}
    </th>
  );

  return (
    <div className="space-y-3 pb-8">

      {/* ── STATS BAR ── */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">
        <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
          <Activity size={13} />
        </div>
        <div className="flex items-center gap-3 flex-wrap text-xs">
          <span><span className="font-semibold text-[var(--foreground)]">{pagination.total}</span> <span className="text-[var(--muted)]">total</span></span>
          <span><span className="font-semibold text-emerald-500">{newStats.day}</span> <span className="text-[var(--muted)]">new today</span></span>
          <span><span className="font-semibold text-blue-500">{activeStats.day}</span> <span className="text-[var(--muted)]">active</span></span>
        </div>
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-xs text-[var(--muted)]">{pagination.total} users</span>
          <button onClick={() => { fetchUsersStats(); fetchUsersList(); }} className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
            <RefreshCcw size={12} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* ── SEARCH + FILTER ── */}
      <AdminSearchInput
        value={search}
        onChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        placeholder="Search by name, email…"
        maxWidth="max-w-none"
        onFilter={() => setShowFilters(true)}
        hasActiveFilter={Boolean(filters.userType || filters.from || filters.to)}
        filterTitle="Filter users"
      />

      {/* ── TABLE & LIST ── */}
      {loading ? (
        <div className="space-y-2.5 animate-pulse">
          {/* Desktop skeleton */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)]">
            <div className="h-10 bg-[var(--background)] border-b border-[var(--border)]" />
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="px-4 py-3 flex items-center justify-between border-b border-[var(--border)]/40 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--background)]" />
                  <div className="space-y-1">
                    <div className="h-3 w-28 bg-[var(--background)] rounded" />
                    <div className="h-2 w-16 bg-[var(--background)] rounded" />
                  </div>
                </div>
                <div className="h-3 w-36 bg-[var(--background)] rounded" />
                <div className="h-3 w-8 bg-[var(--background)] rounded" />
                <div className="h-5 w-16 bg-[var(--background)] rounded-full" />
                <div className="h-3 w-20 bg-[var(--background)] rounded" />
                <div className="h-3 w-20 bg-[var(--background)] rounded" />
                <div className="h-7 w-24 bg-[var(--background)] rounded-lg" />
              </div>
            ))}
          </div>

          {/* Mobile skeleton */}
          <div className="lg:hidden space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[var(--background)]" />
                    <div className="space-y-1">
                      <div className="h-3 w-28 bg-[var(--background)] rounded" />
                      <div className="h-2.5 w-40 bg-[var(--background)] rounded" />
                    </div>
                  </div>
                  <div className="h-6 w-16 bg-[var(--background)] rounded-lg" />
                </div>
                <div className="flex justify-between pt-2 border-t border-[var(--border)]/40">
                  <div className="h-2.5 w-16 bg-[var(--background)] rounded" />
                  <div className="h-2.5 w-20 bg-[var(--background)] rounded" />
                  <div className="h-2.5 w-20 bg-[var(--background)] rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden lg:block rounded-xl overflow-hidden border border-[var(--border)]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--background)] border-b border-[var(--border)]">
                <tr>
                  <SortTh field="name"        label="User" />
                  <th className="px-4 py-3 font-medium text-[var(--muted)]">Contact</th>
                  <SortTh field="totalOrders" label="Orders" />
                  <th className="px-4 py-3 font-medium text-[var(--muted)]">{ADMIN_COLUMNS.ROLE}</th>
                  <SortTh field="joinDate"    label="Joined" />
                  <SortTh field="lastLogin"   label={ADMIN_COLUMNS.LAST_ACTIVE} />
                  <th className="px-4 py-3 font-medium text-[var(--muted)] text-right">{ADMIN_COLUMNS.ACTIONS}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] bg-[var(--card)]">
                {users.map(u => (
                  <tr key={u._id} onClick={() => setSelectedUser(u)} className="hover:bg-[var(--foreground)]/[0.01] cursor-pointer transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar user={u} />
                        <div>
                          <p className="font-medium text-[var(--foreground)]">{u.name}</p>
                          <p className="text-[10px] text-[var(--muted)] font-mono">{u.userId}</p>
                          <div className="flex gap-1 mt-1">
                            {u.tags?.map(tag => (
                              <span key={tag} className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${tagColor(tag)}`}>#{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1.5">
                        <p className="text-[var(--foreground)] font-medium">{u.email}</p>
                        {u.email && (
                          <CopyButton text={u.email} variant="icon" iconSize={11} className="p-1 text-[var(--muted)] hover:text-[var(--accent)]" title={ADMIN_ACTIONS.COPY_GMAIL} />
                        )}
                      </div>
                      <p className="text-[10px] text-[var(--muted)]">{u.phone || "No phone"}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--foreground)]">{u.totalOrders || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-[10px] font-medium capitalize ${ROLE_STYLES[u.userType] || ROLE_STYLES.user}`}>
                        {u.userType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--foreground)]">{formatDate(u.createdAt)}</p>
                      <p className="text-[10px] text-[var(--muted)]">{formatTime(u.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--foreground)]">{u.lastLogin ? formatDate(u.lastLogin) : "Never"}</p>
                      <p className="text-[10px] text-[var(--muted)]">{formatTime(u.lastLogin)}</p>
                      {u.lastLoginIp && <p className="text-[9px] text-[var(--muted)]/50 font-mono">{u.lastLoginIp.split(",")[0]}</p>}
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <RoleDropdown
                        value={u.userType}
                        disabled={updatingUserId === u.userId || u.userType === "owner"}
                        onChange={v => changeUserRole(u.userId, v)}
                      />
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr><td colSpan={7} className="text-center py-12 text-[var(--muted)]">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="lg:hidden space-y-2.5">
            {users.map(u => (
              <div key={u._id} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-sm space-y-2.5">
                {/* Header: Avatar, Name, Email, Role */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Avatar user={u} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs font-semibold text-[var(--foreground)] truncate">{u.name}</p>
                        {u.tags && u.tags.length > 0 && (
                          <div className="flex gap-1 flex-wrap">
                            {u.tags.map(tag => (
                              <span key={tag} className={`px-1.5 py-0.2 rounded text-[9px] font-medium ${tagColor(tag)}`}>#{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--muted)]">
                        <span className="truncate">{u.email}</span>
                        {u.email && (
                          <CopyButton text={u.email} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]" title={ADMIN_ACTIONS.COPY_GMAIL} />
                        )}
                      </div>
                      <p className="text-[10px] text-[var(--muted)] font-mono truncate">ID: {u.userId}</p>
                    </div>
                  </div>

                  {/* Role picker */}
                  <div className="shrink-0">
                    <RoleDropdown
                      value={u.userType} compact
                      disabled={updatingUserId === u.userId || u.userType === "owner"}
                      onChange={v => changeUserRole(u.userId, v)}
                    />
                  </div>
                </div>

                {/* Footer: Order count, Activity, Details button */}
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]/40 text-[10px] text-[var(--muted)]">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[var(--foreground)]">{u.totalOrders || 0} orders</span>
                    <span>Active {u.lastLogin ? formatDate(u.lastLogin) : "Never"}</span>
                  </div>

                  <button
                    onClick={() => setSelectedUser(u)}
                    className="flex items-center gap-1 font-medium text-[var(--accent)] hover:underline active:scale-95 transition-all text-[11px]"
                  >
                    <span>Details</span>
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <AdminPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}

      {/* ── USER DETAIL DRAWER ── */}
      {selectedUser && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">User Details</h3>
              <button onClick={() => setSelectedUser(null)} className="w-7 h-7 rounded-lg bg-[var(--foreground)]/[0.04] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/10 transition-colors">
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Profile Card */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]/60">
                <Avatar user={selectedUser} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-bold text-[var(--foreground)] truncate">{selectedUser.name}</p>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-medium uppercase tracking-wider ${ROLE_STYLES[selectedUser.userType] || ROLE_STYLES.user}`}>
                      {selectedUser.userType}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--muted)] font-mono mt-0.5 truncate">ID: {selectedUser.userId}</p>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider">Category Tag</p>
                <div className="flex flex-wrap gap-1.5">
                  {ALLOWED_TAGS.map(tag => {
                    const active = selectedUser.tags?.includes(tag);
                    return (
                      <button key={tag} onClick={() => active ? removeTag(selectedUser, tag) : addTag(selectedUser, tag)}
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${active ? tagColor(tag) + " ring-1 ring-current font-semibold" : "bg-[var(--background)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
                        {active ? `✓ ${tag}` : `+ ${tag}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role change */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-[var(--muted)] uppercase tracking-wider">Change Role</p>
                <RoleDropdown
                  value={selectedUser.userType}
                  disabled={updatingUserId === selectedUser.userId || selectedUser.userType === "owner"}
                  onChange={v => { changeUserRole(selectedUser.userId, v); setSelectedUser(null); }}
                />
                {selectedUser.userType === "owner" && <p className="text-[10px] text-rose-500">Owner role cannot be changed.</p>}
              </div>

              {/* Info Group */}
              <div className="space-y-2 rounded-xl bg-[var(--background)] p-3 border border-[var(--border)]/60 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[var(--muted)]">Email</span>
                  <span className="font-medium text-[var(--foreground)] truncate max-w-[200px]">{selectedUser.email}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[10px] text-[var(--muted)]">Phone</span>
                  <span className="font-mono text-[var(--foreground)]">{selectedUser.phone || "Not provided"}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[10px] text-[var(--muted)]">Total Orders</span>
                  <span className="font-semibold text-[var(--accent)]">{selectedUser.totalOrders || 0}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[10px] text-[var(--muted)]">Joined</span>
                  <span className="text-[11px] text-[var(--muted)]">{formatDate(selectedUser.createdAt, true)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                  <span className="text-[10px] text-[var(--muted)]">Last Active</span>
                  <span className="font-mono text-[11px] text-[var(--foreground)]">{selectedUser.lastLogin ? formatDateTime(selectedUser.lastLogin) : "Never"}</span>
                </div>
                {selectedUser.lastLoginIp && (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]/40">
                    <span className="text-[10px] text-[var(--muted)]">Last IP</span>
                    <span className="font-mono text-[10px] text-[var(--muted)]">{selectedUser.lastLoginIp.split(",")[0]}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FILTER PANEL ── */}
      {showFilters && (
        <div className="fixed inset-0 z-[1200] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowFilters(false)} />
          <div className="relative w-full max-w-xs bg-[var(--card)] border-l border-[var(--border)] shadow-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--foreground)]">Filters</span>
              <button onClick={() => setShowFilters(false)} className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)]"><X size={15} /></button>
            </div>

            <div>
              <p className="text-[10px] text-[var(--muted)] mb-2">Sort by</p>
              <div className="flex gap-2">
                <select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1); }}
                  className="flex-1 px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]">
                  <option value="lastLogin">Last Active</option>
                  <option value="totalOrders">Orders</option>
                  <option value="joinDate">Join Date</option>
                  <option value="name">Name</option>
                </select>
                <button onClick={() => { setOrder(o => o === "asc" ? "desc" : "asc"); setPage(1); }}
                  className="px-3 py-2 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)]">
                  {order === "asc" ? "↑ Asc" : "↓ Desc"}
                </button>
              </div>
            </div>

            <div>
              <p className="text-[10px] text-[var(--muted)] mb-2">Role</p>
              <div className="grid grid-cols-2 gap-1.5">
                {["user","member","admin","owner"].map(type => (
                  <button key={type} onClick={() => setFilters(f => ({ ...f, userType: f.userType === type ? "" : type }))}
                    className={`py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filters.userType === type ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[10px] text-[var(--muted)] mb-1">From</p>
                <input type="date" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))}
                  className="w-full px-2 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none [color-scheme:dark]" />
              </div>
              <div>
                <p className="text-[10px] text-[var(--muted)] mb-1">To</p>
                <input type="date" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))}
                  className="w-full px-2 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none [color-scheme:dark]" />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => { setFilters({ userType: "", from: "", to: "" }); setPage(1); }}
                className="flex-1 py-2 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                Clear
              </button>
              <button onClick={() => setShowFilters(false)}
                className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:brightness-110 transition-all">
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── ROLE DROPDOWN ── */
function RoleDropdown({ value, onChange, disabled, compact }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const roles = [
    { value: "user",   label: "User",   icon: <User size={11} /> },
    { value: "member", label: "Member", icon: <Crown size={11} /> },
    ...(value === "owner" ? [{ value: "owner", label: "Owner", icon: <ShieldAlert size={11} /> }] : []),
  ];
  const selected = roles.find(r => r.value === value);

  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium transition-all ${compact ? "w-24" : "w-32"} ${disabled ? "opacity-40 cursor-not-allowed" : "hover:border-[var(--accent)]/30"} ${open ? "border-[var(--accent)]" : ""}`}
      >
        <span className="text-[var(--accent)]">{selected?.icon}</span>
        <span className="flex-1 text-left capitalize text-[var(--foreground)]">{selected?.label}</span>
        <ChevronDown size={12} className={`text-[var(--muted)] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute z-[1300] right-0 mt-1 w-full min-w-[120px] rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-xl p-1">
          {roles.map(role => (
            <button key={role.value} onClick={() => { onChange(role.value); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium capitalize transition-colors ${role.value === value ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5"}`}>
              <span className={role.value === value ? "text-white" : "text-[var(--accent)]"}>{role.icon}</span>
              {role.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── AVATAR ── */
function Avatar({ user, size = "md" }) {
  const [imgError, setImgError] = useState(false);
  const sz = size === "lg" ? "w-11 h-11 text-sm" : size === "sm" ? "w-6 h-6 text-[10px]" : "w-8 h-8 text-xs";
  const initials = user?.name ? user.name.slice(0, 2).toUpperCase() : (user?.userId?.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "U");

  if (user?.avatar && !imgError) {
    return (
      <img
        src={user.avatar}
        alt={user.name || "User"}
        onError={() => setImgError(true)}
        className={`${sz} rounded-lg object-cover border border-[var(--border)] shrink-0`}
      />
    );
  }

  return (
    <div className={`${sz} rounded-lg flex items-center justify-center font-semibold text-white bg-gradient-to-br from-[var(--accent)] to-purple-600 shrink-0 shadow-sm`}>
      {size === "lg" ? (user?.name?.slice(0, 2).toUpperCase() || <User size={16} />) : initials}
    </div>
  );
}

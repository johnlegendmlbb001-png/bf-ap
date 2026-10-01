"use client";

import { useEffect, useState, useRef } from "react";
import {
  Search, RefreshCcw, User, Shield, ShieldAlert, ShieldCheck,
  Mail, Activity, Filter, X, ChevronDown, Loader2, Users,
  Tag, Plus, Crown
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import CopyButton from "@/components/UI/CopyButton";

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

const fmtDate = (d, opts) => d ? new Date(d).toLocaleDateString("en-IN", opts || { day: "2-digit", month: "short", year: "numeric" }) : "—";
const fmtTime = (d) => d ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "";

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
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            value={search}
            onChange={e => { setPage(1); setSearch(e.target.value); }}
            placeholder="Search by name, email…"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
        <button
          onClick={() => setShowFilters(true)}
          className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
            filters.userType || filters.from || filters.to
              ? "bg-[var(--accent)] text-white border-[var(--accent)]"
              : "bg-[var(--card)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
          }`}
        >
          <Filter size={12} /> Filter
        </button>
      </div>

      {/* ── TABLE ── */}
      {loading ? (
        <div className="py-20 flex items-center justify-center">
          <Loader2 size={22} className="animate-spin text-[var(--accent)]" />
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
                  <th className="px-4 py-3 font-medium text-[var(--muted)]">Role</th>
                  <SortTh field="joinDate"    label="Joined" />
                  <SortTh field="lastLogin"   label="Last Active" />
                  <th className="px-4 py-3 font-medium text-[var(--muted)] text-right">Actions</th>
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
                          <CopyButton text={u.email} variant="icon" iconSize={11} className="p-1 text-[var(--muted)] hover:text-[var(--accent)]" title="Copy Gmail" />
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
                      <p className="text-[var(--foreground)]">{fmtDate(u.createdAt, { day: "2-digit", month: "short" })}</p>
                      <p className="text-[10px] text-[var(--muted)]">{fmtTime(u.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[var(--foreground)]">{u.lastLogin ? fmtDate(u.lastLogin, { day: "2-digit", month: "short" }) : "Never"}</p>
                      <p className="text-[10px] text-[var(--muted)]">{fmtTime(u.lastLogin)}</p>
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
              <div key={u._id} onClick={() => setSelectedUser(u)} className="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] cursor-pointer hover:border-[var(--accent)]/30 transition-all shadow-sm space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <Avatar user={u} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--foreground)] truncate">{u.name}</p>
                      <div className="flex items-center gap-1 text-[10px] font-mono text-[var(--muted)]" onClick={e => e.stopPropagation()}>
                        <span className="truncate">{u.email}</span>
                        {u.email && (
                          <CopyButton text={u.email} variant="icon" iconSize={10} className="p-0.5 text-[var(--muted)] hover:text-[var(--accent)]" title="Copy Gmail" />
                        )}
                      </div>
                      <p className="text-[10px] text-[var(--muted)] font-mono truncate mt-0.5">ID: {u.userId}</p>
                      {u.phone && <p className="text-[10px] text-[var(--muted)] truncate">{u.phone}</p>}
                      {u.tags && u.tags.length > 0 && (
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {u.tags.map(tag => <span key={tag} className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${tagColor(tag)}`}>#{tag}</span>)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div onClick={e => e.stopPropagation()} className="shrink-0">
                    <RoleDropdown
                      value={u.userType} compact
                      disabled={updatingUserId === u.userId || u.userType === "owner"}
                      onChange={v => changeUserRole(u.userId, v)}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]/40 text-[10px] text-[var(--muted)] flex-wrap gap-2">
                  <span className="font-medium text-[var(--foreground)]">{u.totalOrders || 0} orders</span>
                  <span>Joined {fmtDate(u.createdAt, { day: "2-digit", month: "short" })}</span>
                  <span>Active {u.lastLogin ? fmtDate(u.lastLogin, { day: "2-digit", month: "short" }) : "Never"}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
              <span className="text-xs text-[var(--muted)]">Page {pagination.page} of {pagination.totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors">
                  Previous
                </button>
                <button onClick={() => setPage(p => Math.min(pagination.totalPages, p+1))} disabled={page===pagination.totalPages}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30 transition-colors">
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── USER DETAIL DRAWER ── */}
      {selectedUser && (
        <div className="fixed inset-0 z-[1100] flex justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-sm bg-[var(--card)] border-l border-[var(--border)] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">User Details</h3>
              <button onClick={() => setSelectedUser(null)} className="p-1.5 rounded-lg hover:bg-[var(--foreground)]/5 text-[var(--muted)] transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Profile */}
              <div className="flex items-center gap-3">
                <Avatar user={selectedUser} size="lg" />
                <div>
                  <p className="font-semibold text-[var(--foreground)]">{selectedUser.name}</p>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize ${ROLE_STYLES[selectedUser.userType] || ROLE_STYLES.user}`}>
                    {selectedUser.userType}
                  </span>
                  <p className="text-[10px] text-[var(--muted)] font-mono mt-0.5">{selectedUser.userId}</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <p className="text-[10px] text-[var(--muted)] mb-2">Category tag <span className="opacity-50">(1 max)</span></p>
                <div className="flex flex-wrap gap-1.5">
                  {ALLOWED_TAGS.map(tag => {
                    const active = selectedUser.tags?.includes(tag);
                    return (
                      <button key={tag} onClick={() => active ? removeTag(selectedUser, tag) : addTag(selectedUser, tag)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${active ? tagColor(tag) + " ring-1 ring-current" : "bg-[var(--background)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"}`}>
                        {active ? `✓ ${tag}` : `+ ${tag}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role change */}
              <div>
                <p className="text-[10px] text-[var(--muted)] mb-2">Change role</p>
                <RoleDropdown
                  value={selectedUser.userType}
                  disabled={updatingUserId === selectedUser.userId || selectedUser.userType === "owner"}
                  onChange={v => { changeUserRole(selectedUser.userId, v); setSelectedUser(null); }}
                />
                {selectedUser.userType === "owner" && <p className="text-[10px] text-rose-500 mt-1">Owner role cannot be changed.</p>}
              </div>

              {/* Info */}
              <div className="space-y-3 pt-2 border-t border-[var(--border)]">
                {[
                  ["Email",       selectedUser.email],
                  ["Phone",       selectedUser.phone || "Not provided"],
                  ["Orders",      selectedUser.totalOrders || 0],
                  ["Joined",      fmtDate(selectedUser.createdAt, { dateStyle: "long" })],
                  ["Last Active", selectedUser.lastLogin ? `${fmtDate(selectedUser.lastLogin, { dateStyle: "long" })} ${fmtTime(selectedUser.lastLogin)}` : "Never"],
                  ["Last IP",     selectedUser.lastLoginIp || "Not recorded"],
                ].map(([label, val]) => (
                  <div key={label} className="flex flex-col pb-2 border-b border-[var(--border)]">
                    <span className="text-[10px] text-[var(--muted)]">{label}</span>
                    <span className="text-xs font-medium text-[var(--foreground)] mt-0.5">{val}</span>
                  </div>
                ))}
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
  const sz = size === "lg" ? "w-11 h-11" : size === "sm" ? "w-6 h-6" : "w-8 h-8";
  const initials = user.userId?.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "U";
  if (user.avatar) return <img src={user.avatar} alt={user.name} className={`${sz} rounded-lg object-cover border border-[var(--border)]`} />;
  return (
    <div className={`${sz} rounded-lg flex items-center justify-center text-xs font-semibold text-white bg-[var(--accent)]`}>
      {size === "lg" ? <User size={16} /> : initials}
    </div>
  );
}

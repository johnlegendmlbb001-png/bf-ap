"use client";

import { useState, useEffect } from "react";
import {
  Send, Users, Search, Mail, Loader2, Trash2, Globe,
  Tag, Plus, X, UserPlus, RefreshCcw
} from "lucide-react";
import apiClient from "@/utils/apiClient";

const TAG_COLORS = {
  premium: "bg-amber-500/10 text-amber-600",
  vip:     "bg-amber-500/10 text-amber-600",
  rare:    "bg-indigo-500/10 text-indigo-600",
  special: "bg-indigo-500/10 text-indigo-600",
  new:     "bg-emerald-500/10 text-emerald-600",
  loyal:   "bg-rose-500/10 text-rose-600",
  external:"bg-blue-500/10 text-blue-600",
};
const tagColor = (t) => TAG_COLORS[t?.toLowerCase()] || "bg-[var(--foreground)]/5 text-[var(--muted)]";

const ALLOWED_TAGS = ["premium", "rare", "new", "loyal", "vip", "special"];

export default function PromotionalTab() {
  const [users,         setUsers]         = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [selectedEmails,setSelectedEmails]= useState([]);
  const [subject,       setSubject]       = useState("");
  const [promoTitle,    setPromoTitle]    = useState("");
  const [content,       setContent]       = useState("");
  const [imageUrl,      setImageUrl]      = useState("");
  const [sending,       setSending]       = useState(false);
  const [search,        setSearch]        = useState("");
  const [selectedRole,  setSelectedRole]  = useState("all");
  const [stats,         setStats]         = useState({ todayEmails: 0, totalEmails: 0 });
  const [recentLogs,    setRecentLogs]    = useState([]);
  const [manualEmail,   setManualEmail]   = useState("");
  const [status,        setStatus]        = useState({ type: "", message: "" });
  const [manualEmails,  setManualEmails]  = useState([]);
  const [selectedTag,   setSelectedTag]   = useState(null);
  const [editingTagsUserId, setEditingTagsUserId] = useState(null);
  const [tagLoading,    setTagLoading]    = useState(false);
  const [page,          setPage]          = useState(1);
  const [totalPages,    setTotalPages]    = useState(1);
  const [totalRecords,  setTotalRecords]  = useState(0);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get(
        `/api/admin/users/data?page=${page}&limit=50&role=${selectedRole === "all" ? "" : selectedRole}&tag=${selectedTag || ""}`
      );
      if (res.data.success) {
        setUsers(res.data.data.filter(u => u.email));
        setTotalPages(res.data.pagination?.totalPages || 1);
        setTotalRecords(res.data.pagination?.total || 0);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const res = await apiClient.get("/api/admin/promo-mail/stats");
      if (res.data.success) { setStats(res.data.stats); setRecentLogs(res.data.recentLogs || []); }
    } catch {}
  };

  useEffect(() => { fetchUsers(); }, [page, selectedRole, selectedTag]);
  useEffect(() => { fetchStats(); }, []);

  const allDisplayUsers = [
    ...users.filter(u => !manualEmails.includes(u.email.toLowerCase())),
    ...manualEmails.map(email => ({ _id: `manual-${email}`, email, name: "External", userType: "external", isManual: true, tags: ["external"] }))
  ];

  const filteredUsers = allDisplayUsers.filter(u => {
    const s = search.toLowerCase();
    const matchSearch = u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s);
    const matchRole = selectedRole === "all" || (selectedRole === "external" ? u.isManual : u.userType === selectedRole);
    return matchSearch && matchRole;
  });

  const uniqueTags = Array.from(new Set([...users.flatMap(u => u.tags || []), ...ALLOWED_TAGS]));

  const handleUpdateTags = async (userId, tags) => {
    try {
      setTagLoading(true);
      const user = allDisplayUsers.find(u => u._id === userId);
      if (user?.isManual) { setEditingTagsUserId(null); return; }
      const res = await apiClient.post("/api/admin/users/tags", { userId, tags });
      if (res.data.success) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, tags: res.data.tags } : u));
        setEditingTagsUserId(null);
      }
    } catch { }
    finally { setTagLoading(false); }
  };

  const addTagToUser   = (user, tag) => { if (!tag || user.tags?.includes(tag)) return; handleUpdateTags(user._id, [tag]); };
  const removeTagFromUser = (user, tag) => handleUpdateTags(user._id, (user.tags || []).filter(t => t !== tag));

  const addManualEmail = () => {
    if (!manualEmail) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(manualEmail)) { setStatus({ type: "error", message: "Invalid email." }); return; }
    const clean = manualEmail.trim().toLowerCase();
    if (selectedEmails.includes(clean)) return;
    setManualEmails(prev => [...prev, clean]);
    setSelectedEmails(prev => [...prev, clean]);
    setManualEmail("");
  };

  const removeManualEmail = (e, email) => {
    e.stopPropagation();
    const t = email.toLowerCase();
    setManualEmails(prev => prev.filter(m => m.toLowerCase() !== t));
    setSelectedEmails(prev => prev.filter(m => m.toLowerCase() !== t));
  };

  const toggleSelectAll = () => {
    const pageEmails = filteredUsers.map(u => u.email);
    const allSelected = pageEmails.every(e => selectedEmails.includes(e));
    if (allSelected) setSelectedEmails(prev => prev.filter(e => !pageEmails.includes(e)));
    else setSelectedEmails(prev => [...new Set([...prev, ...pageEmails])]);
  };

  const toggleSelectUser = (email) =>
    setSelectedEmails(prev => prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]);

  const handleSend = async () => {
    if (!selectedEmails.length) { setStatus({ type: "error", message: "Select at least one recipient." }); return; }
    if (!subject || !content)   { setStatus({ type: "error", message: "Subject and body are required." }); return; }
    try {
      setSending(true);
      const batchSize = 50;
      let success = 0, failed = 0;
      for (let i = 0; i < selectedEmails.length; i += batchSize) {
        const batch = selectedEmails.slice(i, i + batchSize);
        setStatus({ type: "info", message: `Sending batch ${Math.floor(i/batchSize)+1}/${Math.ceil(selectedEmails.length/batchSize)}…` });
        const res = await apiClient.post("/api/admin/promo-mail", { emails: batch, subject, promoTitle, content, imageUrl });
        if (res.data.success) { success += res.data.report.success; failed += res.data.report.failed; fetchStats(); }
        else failed += batch.length;
        if (i + batchSize < selectedEmails.length) await new Promise(r => setTimeout(r, 1000));
      }
      setStatus({ type: "success", message: `Done — ${success} sent, ${failed} failed.` });
      setSubject(""); setPromoTitle(""); setContent(""); setImageUrl(""); setSelectedEmails([]);
    } catch { setStatus({ type: "error", message: "An error occurred." }); }
    finally { setSending(false); }
  };

  const useTemplate = (log) => {
    setSubject(log.subject || ""); setPromoTitle(log.promoTitle || "");
    setContent(log.content || ""); setImageUrl(log.imageUrl || "");
    setStatus({ type: "success", message: "Template loaded." });
  };

  const statusColor = status.type === "success" ? "text-emerald-500" : status.type === "error" ? "text-rose-500" : "text-blue-500";

  return (
    <div className="space-y-4 pb-8">

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Today",    value: stats.todayEmails, sub: "emails sent" },
          { label: "Lifetime", value: stats.totalEmails, sub: "total reach" },
          { label: "External", value: manualEmails.length, sub: "added" },
          { label: "Database", value: totalRecords, sub: "contacts" },
        ].map(s => (
          <div key={s.label} className="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <p className="text-[10px] text-[var(--muted)]">{s.label}</p>
            <p className="text-base font-bold text-[var(--foreground)] font-mono">{s.value}</p>
            <p className="text-[10px] text-[var(--muted)]/60">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── MAIN GRID ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">

        {/* LEFT: Recipients */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--foreground)]">Recipients ({selectedEmails.length})</span>
            <button onClick={toggleSelectAll} className="text-[11px] text-[var(--accent)] hover:brightness-110">
              {filteredUsers.every(u => selectedEmails.includes(u.email)) && filteredUsers.length > 0 ? "Deselect All" : "Select All"}
            </button>
          </div>

          {/* Role filters */}
          <div className="flex flex-wrap gap-1.5">
            {["all","user","member","admin","owner","external"].map(role => (
              <button
                key={role}
                onClick={() => { setSelectedRole(role); setPage(1); }}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium capitalize transition-all ${
                  selectedRole === role
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >{role}</button>
            ))}
          </div>

          {/* Tag filter */}
          <select
            value={selectedTag || ""}
            onChange={e => { setSelectedTag(e.target.value || null); setPage(1); }}
            className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="">All tags</option>
            {uniqueTags.map(t => <option key={t} value={t}>#{t}</option>)}
          </select>

          {/* Manual email input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add external email…"
              value={manualEmail}
              onChange={e => setManualEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addManualEmail()}
              className="flex-1 px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            />
            <button onClick={addManualEmail} className="px-3 py-2 rounded-lg bg-[var(--accent)] text-white text-xs flex items-center gap-1">
              <Plus size={13} /> Add
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Pagination info */}
          <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
            <span>{users.length} of {totalRecords} contacts</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-2 py-1 rounded border border-[var(--border)] disabled:opacity-30 hover:border-[var(--accent)]/30 transition-colors">‹</button>
              <span>{page}/{totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="px-2 py-1 rounded border border-[var(--border)] disabled:opacity-30 hover:border-[var(--accent)]/30 transition-colors">›</button>
            </div>
          </div>

          {/* User list */}
          <div className="h-[420px] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] divide-y divide-[var(--border)]">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 size={20} className="animate-spin text-[var(--accent)]" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[var(--muted)]">No contacts found</div>
            ) : (
              [...filteredUsers]
                .sort((a,b) => selectedEmails.includes(b.email) - selectedEmails.includes(a.email))
                .map(u => {
                  const selected = selectedEmails.includes(u.email);
                  return (
                    <div
                      key={u._id}
                      onClick={() => toggleSelectUser(u.email)}
                      className={`flex items-start gap-3 p-3 cursor-pointer transition-colors ${selected ? "bg-[var(--accent)]/8" : "hover:bg-[var(--foreground)]/[0.02]"}`}
                    >
                      {/* Avatar */}
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold flex-shrink-0 mt-0.5 ${selected ? "bg-[var(--accent)] text-white" : "bg-[var(--foreground)]/8 text-[var(--muted)]"}`}>
                        {u.isManual ? <Globe size={12}/> : u.name?.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-medium text-[var(--foreground)] truncate">{u.name}</p>
                          {u.isManual && <span className="text-[9px] text-[var(--accent)] bg-[var(--accent)]/10 px-1.5 py-0.5 rounded">ext</span>}
                        </div>
                        <p className="text-[10px] text-[var(--muted)] truncate">{u.email}</p>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mt-1.5" onClick={e => e.stopPropagation()}>
                          {u.tags?.map(tag => (
                            <span key={tag} className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium ${tagColor(tag)}`}>
                              {tag}
                              {!u.isManual && (
                                <button onClick={() => removeTagFromUser(u, tag)} className="opacity-60 hover:opacity-100">
                                  <X size={9}/>
                                </button>
                              )}
                            </span>
                          ))}
                          {!u.isManual && editingTagsUserId !== u._id && (
                            <button onClick={() => setEditingTagsUserId(u._id)} className="text-[9px] text-[var(--accent)] hover:underline flex items-center gap-0.5">
                              <Plus size={9}/> tag
                            </button>
                          )}
                        </div>

                        {/* Tag picker */}
                        {editingTagsUserId === u._id && (
                          <div className="mt-2 p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1.5" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] text-[var(--muted)]">Select tag (1 max)</span>
                              <button onClick={() => setEditingTagsUserId(null)} className="text-[9px] text-rose-500">Close</button>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {ALLOWED_TAGS.map(tag => {
                                const active = u.tags?.includes(tag);
                                return (
                                  <button
                                    key={tag}
                                    onClick={() => active ? removeTagFromUser(u, tag) : addTagToUser(u, tag)}
                                    className={`px-2 py-0.5 rounded text-[9px] font-medium transition-all ${active ? tagColor(tag) + " ring-1 ring-current" : "bg-[var(--foreground)]/5 text-[var(--muted)] hover:text-[var(--foreground)]"}`}
                                  >
                                    {active ? `✓ ` : `+ `}{tag}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right: remove / checkbox */}
                      <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
                        {u.isManual && (
                          <button onClick={e => removeManualEmail(e, u.email)} className="p-1 rounded text-[var(--muted)] hover:text-rose-500 transition-colors">
                            <Trash2 size={12}/>
                          </button>
                        )}
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selected ? "bg-[var(--accent)] border-[var(--accent)]" : "border-[var(--border)]"}`}>
                          {selected && <span className="text-white text-[8px] font-bold">✓</span>}
                        </div>
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* RIGHT: Composer */}
        <div className="space-y-3">
          <span className="text-xs font-medium text-[var(--foreground)]">Email Composer</span>

          <div className="space-y-3 p-4 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <div>
              <label className="text-[10px] text-[var(--muted)] block mb-1">Subject</label>
              <input
                type="text"
                placeholder="Ex: Exclusive Offer for You! 🎉"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="text-[10px] text-[var(--muted)] block mb-1">Email Title</label>
              <input
                type="text"
                placeholder="Ex: Special Promotion"
                value={promoTitle}
                onChange={e => setPromoTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="text-[10px] text-[var(--muted)] block mb-1">Banner Image URL <span className="opacity-50">(optional)</span></label>
              <input
                type="text"
                placeholder="https://example.com/banner.png"
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
              />
              {imageUrl && (
                <img src={imageUrl} alt="Banner preview" className="mt-2 w-full rounded-lg border border-[var(--border)] object-cover max-h-24" />
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] text-[var(--muted)]">Message Body</label>
                <span className="text-[9px] text-[var(--accent)]">Supports HTML</span>
              </div>
              <textarea
                placeholder="Dear customer, we have a special promotion for you…"
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full h-[200px] p-3 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] resize-none leading-relaxed"
              />
            </div>

            {status.message && (
              <p className={`text-[11px] ${statusColor} flex items-center gap-1.5`}>
                {status.type === "info" && <Loader2 size={11} className="animate-spin"/>}
                {status.message}
              </p>
            )}

            <button
              onClick={handleSend}
              disabled={sending || selectedEmails.length === 0}
              className="w-full py-2.5 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-40 transition-all"
            >
              {sending ? <Loader2 size={14} className="animate-spin"/> : <Send size={14}/>}
              {sending ? "Sending…" : `Send to ${selectedEmails.length} recipient${selectedEmails.length !== 1 ? "s" : ""}`}
            </button>
          </div>
        </div>
      </div>

      {/* ── RECENT CAMPAIGNS ── */}
      {recentLogs.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--foreground)]">Recent Campaigns</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {recentLogs.map(log => (
              <div key={log._id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--card)] space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[var(--foreground)] truncate">{log.subject}</p>
                    <p className="text-[10px] text-[var(--muted)]">{new Date(log.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  <button
                    onClick={() => useTemplate(log)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--accent)]/10 hover:bg-[var(--accent)] text-[var(--accent)] hover:text-white text-[10px] font-medium transition-all"
                  >
                    Use
                  </button>
                </div>
                <div className="flex gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600">✓ {log.successCount}</span>
                  <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-600">✕ {log.failedCount}</span>
                  <span className="px-2 py-0.5 rounded bg-[var(--foreground)]/5 text-[var(--muted)]">by {log.sentBy}</span>
                </div>
                <p className="text-[10px] text-[var(--muted)]/60 line-clamp-2 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: (log.content || "").replace(/<[^>]*>?/gm, " ") }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  LogOut,
  Copy,
  Check,
  Pencil,
  Plus,
  X,
  Crown
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import { useAuthStore } from "@/store/useAuthStore";
import { useClipboard } from "@/hooks/useClipboard";

interface UserDetails {
  name: string;
  email: string;
  phone: string;
  userId?: string;
  userType?: string;
}

interface AccountTabProps {
  userDetails: UserDetails;
}

export default function AccountTab({ userDetails }: AccountTabProps) {
  const { copied: copiedId, copy: copyId } = useClipboard();

  // Phone editing state
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState(userDetails.phone || "");
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState(false);

  const { logout, setUserDetails } = useAuthStore();

  const handleCopyId = () => {
    if (!userDetails.userId) return;
    copyId(userDetails.userId);
  };

  const handleSavePhone = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = phoneInput.trim().replace(/[\s\-\(\)]/g, "");
    if (!trimmed) {
      setPhoneError("Please enter a phone number");
      return;
    }
    if (trimmed.length < 10) {
      setPhoneError("Phone number must be at least 10 digits");
      return;
    }

    setPhoneLoading(true);
    setPhoneError("");

    try {
      const res = await apiClient.post("/api/user/update-phone", { phone: trimmed });
      const data = res.data;
      if (data.success) {
        setUserDetails({ phone: data.phone });
        setPhoneSuccess(true);
        setTimeout(() => {
          setPhoneSuccess(false);
          setIsEditingPhone(false);
        }, 1200);
      } else {
        setPhoneError(data.message || "Failed to update phone number");
      }
    } catch (err: any) {
      setPhoneError(err.response?.data?.message || "Failed to update phone number");
    } finally {
      setPhoneLoading(false);
    }
  };

  const initial = userDetails.name ? userDetails.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* UNIFIED PREMIUM ACCOUNT CARD */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/85 hover:border-[var(--accent)]/40 backdrop-blur-md shadow-2xs divide-y divide-[var(--border)] group transition-all"
      >
        {/* NEW STYLE SVG ART: Cyber Geometrics / Constellation Tech Grid */}
        <svg
          className="absolute right-0 top-0 h-64 w-64 pointer-events-none transition-opacity duration-300 opacity-20 dark:opacity-30 group-hover:opacity-30 dark:group-hover:opacity-40 text-[var(--accent)]"
          viewBox="0 0 240 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="account-mesh-glow" cx="60%" cy="30%" r="70%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Glowing Aura backdrop */}
          <circle cx="180" cy="60" r="90" fill="url(#account-mesh-glow)" />

          {/* Hexagonal / Geometric Orbitals */}
          <polygon
            points="180,10 225,35 225,85 180,110 135,85 135,35"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <polygon
            points="180,25 210,42 210,77 180,95 150,77 150,42"
            stroke="currentColor"
            strokeWidth="1.5"
          />

          {/* Constellation Nodes and Rays */}
          <line x1="180" y1="60" x2="135" y2="85" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="180" y1="60" x2="225" y2="35" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="180" y1="60" x2="90" y2="160" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.5" />
          <line x1="135" y1="85" x2="80" y2="110" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
          <line x1="80" y1="110" x2="40" y2="180" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" strokeOpacity="0.4" />

          {/* Radiant Points */}
          <circle cx="180" cy="60" r="4.5" fill="currentColor" />
          <circle cx="135" cy="85" r="3.5" fill="currentColor" />
          <circle cx="80" cy="110" r="3" fill="currentColor" />
          <circle cx="225" cy="35" r="2.5" fill="currentColor" />
          <circle cx="90" cy="160" r="2.5" fill="currentColor" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="180" r="2" fill="currentColor" />

          {/* Sleek Outer Sweep Arc */}
          <path
            d="M50 240C90 190 140 140 240 120"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeOpacity="0.5"
          />
        </svg>

        {/* SECTION 1: PROFILE HERO HEADER */}
        <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Sleek Gradient Avatar */}
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 via-[var(--accent)]/10 to-transparent border border-[var(--accent)]/30 text-[var(--accent)] font-extrabold text-base flex items-center justify-center shrink-0 shadow-2xs">
                {initial}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--card)]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-[var(--foreground)] tracking-tight truncate">
                  {userDetails.name || "BlueBuff User"}
                </h1>
              </div>

              {userDetails.userId && (
                <button
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1.5 mt-0.5 text-xs font-mono font-medium text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer group/id"
                  title="Click to copy User ID"
                >
                  <span>ID: <strong className="text-[var(--foreground)]/80 font-semibold">{userDetails.userId}</strong></span>
                  {copiedId ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-sans font-bold">
                      <Check size={11} /> Copied
                    </span>
                  ) : (
                    <Copy size={11} className="opacity-50 group-hover/id:opacity-100 group-hover/id:text-[var(--accent)] transition-all" />
                  )}
                </button>
              )}
            </div>
          </div>

          {userDetails.userType && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-extrabold bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/25 uppercase tracking-widest shrink-0 shadow-2xs">
              <Crown size={11} />
              {userDetails.userType}
            </span>
          )}
        </div>

        {/* SECTION 2: PROFILE DETAILS (Clean, flat rows) */}
        <div className="relative z-10 p-4 sm:p-5 space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Profile Information
          </p>

          <div className="divide-y divide-[var(--border)]/60 text-xs">
            {/* Email */}
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-2.5 text-[var(--muted)] font-medium">
                <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                  <Mail size={13} />
                </div>
                <span>Email Address</span>
              </div>
              <div className="flex items-center gap-2 pl-8.5 sm:pl-0 truncate">
                <span className="font-mono font-medium text-[var(--foreground)] truncate max-w-[240px] sm:max-w-[280px]" title={userDetails.email}>
                  {userDetails.email || "Not configured"}
                </span>
                {userDetails.email && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 shrink-0">
                    <CheckCircle2 size={10} />
                    Verified
                  </span>
                )}
              </div>
            </div>

            {/* Phone */}
            <div className="py-3">
              {!isEditingPhone ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                  <div className="flex items-center gap-2.5 text-[var(--muted)] font-medium">
                    <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                      <Phone size={13} />
                    </div>
                    <span>Phone Number</span>
                  </div>
                  <div className="flex items-center gap-2 pl-8.5 sm:pl-0">
                    {userDetails.phone ? (
                      <>
                        <span className="font-mono font-semibold text-[var(--foreground)]">
                          {userDetails.phone}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPhoneInput(userDetails.phone || "");
                            setPhoneError("");
                            setIsEditingPhone(true);
                          }}
                          className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-colors cursor-pointer"
                          title="Edit Phone Number"
                        >
                          <Pencil size={12} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPhoneInput("");
                          setPhoneError("");
                          setIsEditingPhone(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[var(--accent)]/15 hover:bg-[var(--accent)]/25 border border-[var(--accent)]/30 text-[var(--accent)] font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-2xs"
                      >
                        <Plus size={12} />
                        <span>Set Phone</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSavePhone} className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-center gap-2.5 text-[var(--muted)] font-medium">
                      <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                        <Phone size={13} />
                      </div>
                      <span>Phone Number</span>
                    </div>

                    <div className="flex items-center gap-1.5 pl-8.5 sm:pl-0">
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (phoneError) setPhoneError("");
                        }}
                        placeholder="10-digit mobile"
                        className="w-36 sm:w-44 px-2.5 py-1 rounded-xl bg-[var(--background)] border border-[var(--border)] text-xs font-mono font-semibold text-[var(--foreground)] placeholder:text-[var(--muted)]/40 focus:border-[var(--accent)] outline-none transition-all"
                        autoFocus
                        disabled={phoneLoading}
                      />
                      <button
                        type="submit"
                        disabled={phoneLoading || !phoneInput.trim()}
                        className="px-3 py-1 rounded-xl bg-[var(--accent)] text-accent-foreground text-xs font-bold hover:brightness-110 disabled:opacity-40 transition-all flex items-center gap-1 shrink-0 cursor-pointer shadow-xs"
                      >
                        {phoneLoading ? (
                          <RotateCw size={11} className="animate-spin" />
                        ) : phoneSuccess ? (
                          <Check size={11} className="text-emerald-500" />
                        ) : (
                          "Save"
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingPhone(false);
                          setPhoneError("");
                        }}
                        disabled={phoneLoading}
                        className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors shrink-0 cursor-pointer"
                        title="Cancel"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>

                  {phoneError && (
                    <p className="text-[11px] text-rose-500 flex items-center justify-end gap-1 font-medium pt-1">
                      <AlertCircle size={11} />
                      <span>{phoneError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Account Status */}
            <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
              <div className="flex items-center gap-2.5 text-[var(--muted)] font-medium">
                <div className="w-6 h-6 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center shrink-0">
                  <ShieldCheck size={13} />
                </div>
                <span>Account Status</span>
              </div>
              <div className="flex items-center gap-2 pl-8.5 sm:pl-0">
                <span className="font-semibold text-[var(--foreground)] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-xs shadow-emerald-500/50" />
                  Verified Member
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: FOOTER ACTIONS */}
        <div className="relative z-10 px-4 sm:px-5 py-3 bg-[var(--foreground)]/[0.02] flex items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <span className="text-[11px] text-[var(--muted)]">
            Signed in to BlueBuff API Dashboard
          </span>

          <button
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--muted)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
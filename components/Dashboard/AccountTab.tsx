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
  X
} from "lucide-react";
import apiClient from "@/utils/apiClient";
import { useAuthStore } from "@/store/useAuthStore";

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
  const [copiedId, setCopiedId] = useState(false);

  // Phone editing state
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState(userDetails.phone || "");
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phoneSuccess, setPhoneSuccess] = useState(false);

  const { logout, setUserDetails } = useAuthStore();

  const handleCopyId = () => {
    if (!userDetails.userId) return;
    navigator.clipboard.writeText(userDetails.userId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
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
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs divide-y divide-[var(--border)] overflow-hidden"
      >
        {/* SECTION 1: SIMPLE PROFILE HEADER */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-accent/10 text-accent font-semibold text-sm flex items-center justify-center shrink-0 select-none">
              {initial}
            </div>

            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-foreground truncate">
                {userDetails.name || "BlueBuff User"}
              </h1>
              {userDetails.userId && (
                <button
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 mt-0.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title="Click to copy User ID"
                >
                  <span>ID: {userDetails.userId}</span>
                  {copiedId ? (
                    <Check size={11} className="text-emerald-500" />
                  ) : (
                    <Copy size={11} className="opacity-40 hover:opacity-100" />
                  )}
                </button>
              )}
            </div>
          </div>

          {userDetails.userType && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-accent/10 text-accent uppercase tracking-wider shrink-0">
              {userDetails.userType}
            </span>
          )}
        </div>

        {/* SECTION 2: PROFILE DETAILS (Clean, flat rows) */}
        <div className="p-5 sm:p-6 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Profile Information
          </p>

          <div className="divide-y divide-[var(--border)] text-xs">
            {/* Email */}
            <div className="py-2.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Mail size={14} className="text-accent shrink-0" />
                <span>Email Address</span>
              </div>
              <div className="flex items-center gap-2 truncate">
                <span className="font-medium text-foreground truncate max-w-[220px]" title={userDetails.email}>
                  {userDetails.email || "Not configured"}
                </span>
                {userDetails.email && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-500">
                    <CheckCircle2 size={10} />
                    Verified
                  </span>
                )}
              </div>
            </div>

            {/* Phone */}
            <div className="py-2.5">
              {!isEditingPhone ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-muted-foreground">
                    <Phone size={14} className="text-accent shrink-0" />
                    <span>Phone Number</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {userDetails.phone ? (
                      <>
                        <span className="font-mono font-medium text-foreground">
                          {userDetails.phone}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPhoneInput(userDetails.phone || "");
                            setPhoneError("");
                            setIsEditingPhone(true);
                          }}
                          className="p-1 rounded-md text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent/10 hover:bg-accent/20 border border-accent/20 text-accent font-medium text-xs transition-colors cursor-pointer"
                      >
                        <Plus size={11} />
                        <span>Set Phone</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSavePhone} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone size={14} className="text-accent shrink-0" />
                      <span>Phone Number</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => {
                          setPhoneInput(e.target.value);
                          if (phoneError) setPhoneError("");
                        }}
                        placeholder="10-digit mobile"
                        className="w-32 sm:w-40 px-2.5 py-1 rounded-lg bg-foreground/5 border border-foreground/15 text-xs font-mono font-medium text-foreground placeholder:text-muted-foreground/40 focus:border-accent outline-none transition-all"
                        autoFocus
                        disabled={phoneLoading}
                      />
                      <button
                        type="submit"
                        disabled={phoneLoading || !phoneInput.trim()}
                        className="px-2.5 py-1 rounded-lg bg-accent text-accent-foreground text-xs font-medium hover:opacity-95 disabled:opacity-40 transition-all flex items-center gap-1 shrink-0 cursor-pointer"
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
                        className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors shrink-0 cursor-pointer"
                        title="Cancel"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>

                  {phoneError && (
                    <p className="text-[11px] text-rose-500 flex items-center justify-end gap-1">
                      <AlertCircle size={11} />
                      <span>{phoneError}</span>
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Account Status */}
            <div className="py-2.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <ShieldCheck size={14} className="text-accent shrink-0" />
                <span>Account Status</span>
              </div>
              <span className="font-medium text-foreground flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Verified Member
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: FOOTER ACTIONS */}
        <div className="px-5 py-3.5 bg-foreground/[0.02] flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="text-[11px] text-muted-foreground/75">
            Signed in to BlueBuff API Dashboard
          </span>

          <button
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0 cursor-pointer"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
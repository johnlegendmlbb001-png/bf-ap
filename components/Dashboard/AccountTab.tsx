"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiShield,
  FiLock,
  FiCheckCircle,
  FiAlertCircle,
  FiZap,
} from "react-icons/fi";
import apiClient from "@/utils/apiClient";

interface UserDetails {
  name: string;
  email: string;
  phone: string;
}

interface AccountTabProps {
  userDetails: UserDetails;
}

export default function AccountTab({ userDetails }: AccountTabProps) {
  const [newPass, setNewPass] = useState("");
  const [passSuccess, setPassSuccess] = useState("");
  const [passError, setPassError] = useState("");
  const [loadingPass, setLoadingPass] = useState(false);

  const handlePasswordUpdate = async () => {
    if (newPass.length < 6) {
      setPassError("Minimum 6 characters required");
      return;
    }
    setLoadingPass(true);
    try {
      const res = await apiClient.post("/api/auth/update-password", {
        identifier: userDetails.email || userDetails.phone,
        newPassword: newPass,
      });
      const data = res.data;
      setLoadingPass(false);
      if (!data.success) {
        setPassError(data.message || "Password update failed");
        return;
      }
      setNewPass("");
      setPassSuccess("Password updated!");
      setTimeout(() => setPassSuccess(""), 4000);
    } catch {
      setLoadingPass(false);
      setPassError("Something went wrong. Try again.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* ACCOUNT HEADER */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] border border-[var(--accent)]/20">
          <FiUser size={18} />
        </div>
        <div>
          <h2 className="text-xl font-black uppercase italic tracking-tighter leading-none">
            MY <span className="text-[var(--accent)]">ACCOUNT</span>
          </h2>
          <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[var(--muted)] opacity-50">
            Your profile details
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* PROFILE CARD */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <div className="h-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 text-[var(--border)] group-hover:text-[var(--accent)]/10 transition-colors">
              <FiZap size={40} />
            </div>

            <div className="flex flex-col items-center text-center mb-5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--accent)]/15 border border-[var(--accent)]/20 flex items-center justify-center text-2xl font-black text-[var(--accent)] italic mb-3 relative">
                {userDetails.name?.charAt(0) || "U"}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-lg bg-[var(--background)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
                  <FiZap size={10} />
                </div>
              </div>
              <h3 className="text-sm font-black uppercase italic tracking-tighter mb-0.5">{userDetails.name}</h3>
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[var(--accent)] opacity-60">Trusted Member</span>
            </div>

            <div className="space-y-3">
              <ProfileItem icon={FiMail} label="Email" value={userDetails.email} />
              <ProfileItem icon={FiPhone} label="Phone" value={userDetails.phone} />
            </div>
          </div>
        </motion.div>

        {/* SECURITY CARD */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-2"
        >
          <div className="p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] h-full">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] border border-[var(--accent)]/20">
                <FiShield size={15} />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase italic tracking-tighter">Change Password</h3>
                <p className="text-[9px] uppercase font-bold text-[var(--muted)]/50 tracking-widest">Set a new password for your account</p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {passSuccess && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-green-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                  <FiCheckCircle size={12} /> {passSuccess}
                </motion.div>
              )}
              {passError && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                  <FiAlertCircle size={12} /> {passError}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col gap-3 max-w-md">
              <div className="relative group">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)] group-focus-within:text-[var(--accent)] transition-colors" size={14} />
                <input
                  type="password"
                  placeholder="New Password..."
                  value={newPass}
                  onChange={(e) => { setNewPass(e.target.value); setPassError(""); }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:bg-[var(--accent)]/5 focus:border-[var(--accent)]/40 text-xs font-bold uppercase tracking-widest outline-none transition-all placeholder:text-[var(--muted)]/40"
                />
              </div>

              <button
                disabled={true}
                onClick={handlePasswordUpdate}
                className="w-full py-3 rounded-xl bg-[var(--accent)] text-white font-black uppercase tracking-[0.2em] text-xs hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loadingPass ? <FiZap className="animate-spin" size={14} /> : "Update Password"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                <p className="text-[8px] font-black uppercase tracking-widest text-[var(--muted)]/50 mb-1">Region</p>
                <p className="text-[10px] font-black italic">India</p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                <p className="text-[8px] font-black uppercase tracking-widest text-[var(--muted)]/50 mb-1">Account Status</p>
                <p className="text-[10px] font-black italic text-[var(--accent)]">Active</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ProfileItem({ icon: Icon, label, value }: any) {
  return (
    <div className="group/item">
      <p className="text-[8px] font-black uppercase tracking-[0.2em] text-[var(--muted)]/50 mb-1 flex items-center gap-1.5">
        <Icon size={9} className="text-[var(--accent)]/50" /> {label}
      </p>
      <p className="text-xs font-bold tracking-wide truncate bg-[var(--background)] px-3 py-2 rounded-xl border border-[var(--border)] group-hover/item:border-[var(--accent)]/30 transition-colors">
        {value || 'NOT SET'}
      </p>
    </div>
  );
}
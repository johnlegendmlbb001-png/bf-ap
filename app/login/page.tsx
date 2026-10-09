"use client";

import { useState, useEffect } from "react";
import { GoogleLogin } from "@react-oauth/google";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiZap,
  FiCheckCircle,
  FiAlertCircle,
  FiLock,
  FiMail,
} from "react-icons/fi";
import { useSearchParams } from "next/navigation";

import { Suspense, useRef } from "react";
import { useTheme } from "@/hooks/useTheme";


function AuthContent() {
  const theme = useTheme();
  const logoSrc = theme === "light" ? "/bb-api-logo-light.png" : "/bb-api-logo.png";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [showOtpField, setShowOtpField] = useState(false);
  const otpInputs = useRef<(HTMLInputElement | null)[]>([]);
  const formRef = useRef<HTMLDivElement>(null);
  const [googleWidth, setGoogleWidth] = useState<number>(340);

  useEffect(() => {
    const updateWidth = () => {
      if (formRef.current) {
        const w = Math.round(formRef.current.clientWidth);
        if (w >= 200 && w <= 400) {
          setGoogleWidth(w);
        }
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedData = value.slice(0, 6).split("");
      const newOtp = [...otp];
      pastedData.forEach((char, i) => {
        if (index + i < 6) newOtp[index + i] = char;
      });
      setOtp(newOtp);
      // Focus last filled or next input
      const nextIndex = Math.min(index + pastedData.length, 5);
      otpInputs.current[nextIndex]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next
    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";

  const handleGoogleLogin = async (credential: string) => {
    if (loading) return;
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credential }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }
      saveSession(data);
    } catch {
      setError("Connection lost");
      setLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) {
      setError("Please enter your Gmail address");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Check your Gmail for the code");
        setShowOtpField(true);
      } else {
        setError(data.message);
      }
    } catch {
      setError("Connection failed");
    }
    setLoading(false);
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otp.join("") }),
      });
      const data = await res.json();
      if (data.success) {
        saveSession(data);
      } else {
        setError(data.message);
      }
    } catch {
      setError("Login failed");
    }
    setLoading(false);
  };

  const saveSession = (data: any) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userName", data.user.name);
    localStorage.setItem("email", data.user.email);
    localStorage.setItem("userId", data.user.userId);
    localStorage.setItem("userType", data.user.userType);
    localStorage.setItem("phone", data.user.phone || "");
    localStorage.setItem("avatar", data.user.avatar || "");
    setUserName(data.user.name);
    setSuccess("done");
    setTimeout(() => window.location.replace(redirectPath), 1500);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
  };

  return (
    <section className="relative min-h-[calc(100dvh-4rem)] flex items-center justify-center py-10 px-4 overflow-hidden bg-[var(--background)]">
      {/* Dynamic ambient backdrop lighting */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[var(--accent)]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

      <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 relative z-10">
        
        {/* LEFT SIDE: Brand Showcase & Value Props */}
        <div className="hidden lg:flex flex-1 flex-col items-start max-w-sm relative z-10 pl-2">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6"
          >
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[var(--accent)] to-purple-600 p-0.5 shadow-md shadow-[var(--accent)]/20 flex items-center justify-center">
                <div className="w-full h-full bg-[var(--background)] rounded-[14px] flex items-center justify-center p-1.5">
                  <Image
                    key={logoSrc}
                    src={logoSrc}
                    alt="Logo"
                    width={32}
                    height={32}
                    className="w-full h-full object-contain"
                    priority
                  />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-[var(--foreground)]">
                  BlueBuff <span className="text-[var(--accent)]">API</span>
                </h2>
                <p className="text-[11px] text-[var(--muted)]">Digital Game Top-Up & API</p>
              </div>
            </div>

            {/* Quick 3 Pill Highlights */}
            <div className="space-y-2.5 w-full">
              {[
                { title: "Instant Top-Up", icon: <FiZap className="text-amber-500" size={14} /> },
                { title: "Developer API", icon: <FiCheckCircle className="text-emerald-500" size={14} /> },
                { title: "Secure & Encrypted", icon: <FiLock className="text-blue-500" size={14} /> },
              ].map((feat, i) => (
                <div key={i} className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-sm">
                  <span className="p-1 rounded-md bg-[var(--background)] border border-[var(--border)] shrink-0">
                    {feat.icon}
                  </span>
                  <span className="text-xs font-semibold text-[var(--foreground)]">{feat.title}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* RIGHT SIDE: Elegant Glass Card Login Form */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="w-full max-w-[360px] relative z-10"
        >
          <div 
            ref={formRef} 
            className="w-full rounded-2xl sm:rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-xl p-5 sm:p-6 shadow-xl relative overflow-hidden"
          >
            {/* Subtle top card glow */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-20 bg-[var(--accent)]/20 rounded-full blur-2xl pointer-events-none" />

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="relative z-10 space-y-4"
            >
              {/* HEADER */}
              <div className="text-center space-y-0.5 pb-0.5">
                <div className="lg:hidden flex justify-center mb-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--background)] border border-[var(--border)] p-1.5 flex items-center justify-center shadow-xs">
                    <Image
                      key={logoSrc}
                      src={logoSrc}
                      alt="Logo"
                      width={36}
                      height={36}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--foreground)]">
                  {showOtpField ? "Verify Code" : "Welcome Back"}
                </h1>
                <p className="text-[11px] text-[var(--muted)]">
                  {showOtpField ? `Code sent to ${email}` : "Sign in to your account"}
                </p>
              </div>

              {/* FEEDBACK BANNERS */}
              <AnimatePresence mode="wait">
                {success && success !== "done" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2 text-center"
                  >
                    <FiCheckCircle className="text-emerald-500 shrink-0" size={14} />
                    <span className="text-[11px] font-bold text-emerald-500 tracking-wide">{success}</span>
                  </motion.div>
                )}

                {success === "done" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-3.5 rounded-xl bg-emerald-500 text-white flex items-center justify-center gap-2 text-center shadow-lg shadow-emerald-500/25"
                  >
                    <FiCheckCircle size={18} />
                    <span className="text-xs font-black uppercase tracking-wider">LOGIN SUCCESSFUL</span>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center gap-2 text-center"
                  >
                    <FiAlertCircle className="text-red-500 shrink-0" size={14} />
                    <span className="text-[11px] font-bold text-red-500 tracking-wide">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ACTION AREA */}
              {success !== "done" && (
                <div className="space-y-4">
                  {/* GOOGLE SECTION (Primary 1-Click Login) */}
                  <div className={`w-full flex justify-center ${loading ? "opacity-50 pointer-events-none" : ""}`}>
                    <div className="w-full flex justify-center items-center py-0.5">
                      <GoogleLogin
                        onSuccess={(res) => res.credential && handleGoogleLogin(res.credential)}
                        onError={() => setError("Connection Failed")}
                        theme={theme === "light" ? "outline" : "filled_black"}
                        size="large"
                        shape="pill"
                        width="300"
                        text="continue_with"
                      />
                    </div>
                  </div>

                  {/* OR DIVIDER */}
                  <div className="relative flex items-center gap-3 py-1">
                    <div className="h-[1px] flex-1 bg-[var(--border)]" />
                    <span className="text-[10px] font-mono font-bold text-[var(--muted)] uppercase tracking-wider">
                      Or with email
                    </span>
                    <div className="h-[1px] flex-1 bg-[var(--border)]" />
                  </div>

                  {/* GMAIL OTP FORM */}
                  <form
                    onSubmit={showOtpField ? handleOtpVerify : handleSendOtp}
                    className="space-y-3"
                  >
                    <div className="space-y-3">
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-3.5 flex items-center text-[var(--muted)] pointer-events-none group-focus-within:text-[var(--accent)] transition-colors">
                          <FiMail size={16} />
                        </div>
                        <input
                          type="email"
                          placeholder="name@gmail.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={showOtpField}
                          className={`w-full h-11 bg-[var(--background)] border border-[var(--border)] rounded-xl pl-10 pr-4 text-xs font-medium text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition-all placeholder:text-[var(--muted)]/60 ${showOtpField ? "opacity-60" : ""}`}
                        />
                        {showOtpField && (
                          <button
                            type="button"
                            onClick={() => { setShowOtpField(false); setOtp(["", "", "", "", "", ""]); setSuccess(""); }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-[var(--accent)] hover:underline"
                          >
                            Change
                          </button>
                        )}
                      </div>

                      <AnimatePresence>
                        {showOtpField && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden space-y-3 pt-1"
                          >
                            <div className="grid grid-cols-6 gap-2">
                              {otp.map((digit, idx) => (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: idx * 0.04 }}
                                >
                                  <input
                                    ref={(el) => {
                                      otpInputs.current[idx] = el;
                                    }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(idx, e)}
                                    required
                                    autoFocus={idx === 0}
                                    className="w-full aspect-square text-center bg-[var(--background)] border border-[var(--border)] rounded-lg text-lg font-black text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/30 transition-all"
                                  />
                                </motion.div>
                              ))}
                            </div>
                            <div className="flex justify-between items-center px-1">
                              <p className="text-[10px] text-[var(--muted)]">Didn't get code?</p>
                              <button 
                                type="button" 
                                onClick={() => handleSendOtp()} 
                                className="text-[10px] font-bold uppercase text-[var(--accent)] hover:underline"
                              >
                                Resend Code
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 relative overflow-hidden bg-gradient-to-r from-[var(--accent)] to-purple-600 hover:brightness-110 active:scale-[0.98] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md shadow-[var(--accent)]/20"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <div className="flex items-center gap-2">
                          {showOtpField ? <FiLock size={14} /> : <FiZap size={14} />}
                          <span>{showOtpField ? "Verify & Proceed" : "Send OTP"}</span>
                        </div>
                      )}
                    </button>
                  </form>

                  {/* LEGAL TERMS */}
                  <div className="pt-2 text-center">
                    <p className="text-[10.5px] text-[var(--muted)] leading-relaxed">
                      By proceeding, you agree to our{" "}
                      <a href="/terms" className="font-semibold text-[var(--foreground)] hover:text-[var(--accent)] underline">Terms</a> &amp;{" "}
                      <a href="/privacy" className="font-semibold text-[var(--foreground)] hover:text-[var(--accent)] underline">Privacy Policy</a>
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthContent />
    </Suspense>
  );
}


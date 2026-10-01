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
    <section className="relative min-h-[calc(100dvh-4rem)] flex items-center justify-center pt-1 pb-6 sm:py-8 lg:py-0 px-4 overflow-hidden bg-[var(--background)]">
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center lg:gap-14 xl:gap-20 relative z-10 -mt-10 sm:-mt-6 lg:mt-0">
        {/* LEFT SIDE DESKTOP LOGO */}
        <div className="hidden lg:flex flex-1 flex-col items-center justify-center relative z-10 lg:-translate-x-14 xl:-translate-x-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative flex items-center justify-center"
          >
            {/* Outer Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute w-88 h-88 rounded-full border border-[var(--accent)]/20 border-dashed"
              style={{ width: "22rem", height: "22rem" }}
            />
            {/* Inner Ring */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute w-72 h-72 rounded-full border-2 border-[var(--accent)]/10"
              style={{ width: "18rem", height: "18rem" }}
            />
            {/* Logo container */}
            <div className="bg-[var(--background)] p-7 rounded-full border border-[var(--border)] relative z-10 flex items-center justify-center">
              <Image
                key={logoSrc}
                src={logoSrc}
                alt="Logo"
                width={195}
                height={195}
                className="w-48 sm:w-52 h-auto object-contain"
                priority
              />
            </div>
          </motion.div>
        </div>

        {/* RIGHT SIDE FORM */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="relative z-10 w-full max-w-[340px] flex flex-col items-center"
        >
          <div ref={formRef} className="w-full relative">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="w-full pb-4"
            >
              {/* HEADER */}
              <div className="flex flex-col items-center text-center mb-5">
                <motion.div
                  variants={itemVariants}
                  className="relative mb-3 lg:hidden"
                >
                  <div className="bg-[var(--background)] p-2.5 rounded-full border border-[var(--border)] flex items-center justify-center">
                    <Image
                      key={logoSrc}
                      src={logoSrc}
                      alt="Logo"
                      width={80}
                      height={80}
                      className="w-16 h-auto object-contain"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-0.5">
                  <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-[var(--foreground)] to-[var(--foreground)]/60">
                    {showOtpField ? "Check Email" : "Login"}
                  </h1>
                  <p className="text-[11px] font-medium text-[var(--muted)]/80 tracking-wide uppercase">
                    {showOtpField ? "Enter the code we sent" : "Welcome back"}
                  </p>
                </motion.div>
              </div>

              <AnimatePresence mode="wait">
                {success && success !== "done" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2 text-center"
                  >
                    <FiCheckCircle className="text-emerald-500 flex-shrink-0" size={14} />
                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{success}</span>
                  </motion.div>
                )}

                {success === "done" && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-6 p-4 rounded-xl bg-emerald-500 text-white flex items-center justify-center gap-2 text-center"
                  >
                    <FiCheckCircle size={20} />
                    <span className="text-sm font-black uppercase tracking-widest">LOGIN SUCCESS</span>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center gap-2 text-center"
                  >
                    <FiAlertCircle className="text-red-500 flex-shrink-0" size={14} />
                    <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ACTION AREA */}
              {success !== "done" && (
                <motion.div variants={containerVariants} className="space-y-6">

                  {/* GMAIL OTP SECTION */}
                  <motion.form
                    variants={itemVariants}
                    onSubmit={showOtpField ? handleOtpVerify : handleSendOtp}
                    className="space-y-4"
                  >
                    <div className="space-y-4">
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center text-[var(--muted)] pointer-events-none group-focus-within:text-[var(--accent)] transition-colors">
                          <FiMail size={18} />
                        </div>
                        <input
                          type="email"
                          placeholder="Enter your Gmail"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          disabled={showOtpField}
                          className={`w-full h-11 bg-[var(--foreground)]/[0.03] border border-[var(--border)] rounded-2xl pl-12 pr-5 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-[var(--accent)]/10 focus:border-[var(--accent)] transition-all placeholder:text-[var(--muted)]/50 ${showOtpField ? "opacity-50" : ""}`}
                        />
                        {showOtpField && (
                          <button
                            type="button"
                            onClick={() => { setShowOtpField(false); setOtp(["", "", "", "", "", ""]); setSuccess(""); }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase text-[var(--accent)] hover:underline"
                          >
                            Change
                          </button>
                        )}
                      </div>

                      <AnimatePresence>
                        {showOtpField && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, y: -10 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -10 }}
                            className="overflow-hidden space-y-4"
                          >
                            <div className="grid grid-cols-6 gap-2">
                              {otp.map((digit, idx) => (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: idx * 0.05 }}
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
                                    className="w-full aspect-square text-center bg-[var(--foreground)]/[0.03] border border-[var(--border)] rounded-xl text-xl font-black focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10 transition-all"
                                  />
                                </motion.div>
                              ))}
                            </div>
                            <div className="flex justify-between items-center px-1">
                              <p className="text-[10px] text-[var(--muted)]/60 font-medium italic">Didn't get it?</p>
                              <button type="button" onClick={() => handleSendOtp()} className="text-[10px] font-black uppercase text-[var(--accent)] hover:text-[var(--foreground)] transition-colors">Resend Code</button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 relative overflow-hidden group/btn bg-[var(--accent)] text-white font-black uppercase tracking-widest rounded-2xl hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2.5"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/btn:animate-[shimmer_2s_infinite]" />
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <div className="flex items-center gap-2 relative z-10">
                          {showOtpField ? <FiLock size={14} /> : <FiZap size={14} />}
                          <span className="text-[11px] leading-none">{showOtpField ? "Verify & Login" : "Send OTP"}</span>
                        </div>
                      )}
                    </button>
                  </motion.form>

                  {/* DIVIDER */}
                  <div className="relative flex items-center gap-4 py-2">
                    <div className="h-[1px] flex-1 bg-[var(--border)]/30" />
                    <span className="text-[9px] font-black text-[var(--muted)] uppercase tracking-[0.2em]">Log in with</span>
                    <div className="h-[1px] flex-1 bg-[var(--border)]/30" />
                  </div>

                  {/* GOOGLE SECTION (Always Available) */}
                  <motion.div variants={itemVariants} className={`relative flex justify-center w-full ${loading ? "opacity-50 pointer-events-none" : ""}`}>
                    <div className="w-full h-11 flex justify-center items-center rounded-2xl overflow-hidden [&>div]:!w-full [&>div]:!h-full [&_iframe]:!w-full [&_iframe]:!h-full">
                      <GoogleLogin
                        key={googleWidth}
                        onSuccess={(res) => res.credential && handleGoogleLogin(res.credential)}
                        onError={() => setError("Connection Failed")}
                        theme="filled_black"
                        size="large"
                        shape="rectangular"
                        width={googleWidth ? String(googleWidth) : "340"}
                        text="signin_with"
                      />
                    </div>
                  </motion.div>

                  {/* TERMS */}
                  <motion.div variants={itemVariants} className="pt-4 text-center">
                    <p className="text-[11px] font-medium text-[var(--muted)]/80 leading-relaxed">
                      By logging in, you agree to our <br />
                      <a href="/terms" className="font-bold text-[var(--accent)] hover:underline">Terms & Conditions</a> and <a href="/privacy" className="font-bold text-[var(--accent)] hover:underline">Privacy Policy</a>
                    </p>
                  </motion.div>

                </motion.div>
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


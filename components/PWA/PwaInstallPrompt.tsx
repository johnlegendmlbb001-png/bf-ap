"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiDownload, FiX, FiShare, FiPlusSquare } from "react-icons/fi";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Check if already running in standalone mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    // Check if dismissed recently (within 7 days)
    const dismissedAt = localStorage.getItem("bb_pwa_dismissed_at");
    if (dismissedAt) {
      const daysSinceDismissed = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) {
        return;
      }
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen for Chrome/Android/Edge beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowPrompt(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // For iOS users who haven't installed, show after 3s delay
    let iosTimer: NodeJS.Timeout;
    if (isIosDevice) {
      iosTimer = setTimeout(() => {
        setShowPrompt(true);
      }, 3000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      if (iosTimer) clearTimeout(iosTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        setShowPrompt(false);
      }
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setShowIOSGuide(false);
    localStorage.setItem("bb_pwa_dismissed_at", Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <>
      {/* Floating Install Banner */}
      <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
        <div className="bg-[#0f1015]/95 backdrop-blur-xl border border-cyan-500/30 shadow-[0_0_25px_rgba(6,182,212,0.15)] rounded-2xl p-4 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-black border border-white/10 shrink-0 flex items-center justify-center">
                <Image
                  src="/icons/icon-192x192.png"
                  alt="BlueBuff App"
                  width={44}
                  height={44}
                  className="object-contain"
                />
              </div>
              <div>
                <h4 className="font-semibold text-sm leading-tight text-white flex items-center gap-1.5">
                  Install BlueBuff
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    App
                  </span>
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Fast access, instant top-ups & deals
                </p>
              </div>
            </div>

            <button
              onClick={handleDismiss}
              aria-label="Close"
              className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
            >
              <FiX size={16} />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={handleInstallClick}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold text-xs py-2.5 px-4 rounded-xl transition shadow-lg shadow-cyan-500/20 active:scale-[0.98]"
            >
              <FiDownload size={14} className="stroke-[2.5]" />
              {isIOS && !deferredPrompt ? "How to Install" : "Install Now"}
            </button>
            <button
              onClick={handleDismiss}
              className="px-3 py-2.5 text-xs text-neutral-400 hover:text-white font-medium rounded-xl hover:bg-white/5 transition"
            >
              Not now
            </button>
          </div>
        </div>
      </div>

      {/* iOS Instructions Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0f1015] border border-cyan-500/30 rounded-2xl max-w-sm w-full p-5 text-white shadow-2xl relative">
            <button
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
            >
              <FiX size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-black border border-white/10 flex items-center justify-center">
                <Image
                  src="/icons/icon-192x192.png"
                  alt="BlueBuff"
                  width={40}
                  height={40}
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="text-base font-semibold">Install on iOS</h3>
                <p className="text-xs text-neutral-400">Add BlueBuff to your Home Screen</p>
              </div>
            </div>

            <ol className="space-y-3 text-xs text-neutral-300 mb-5">
              <li className="flex items-center gap-3 bg-white/5 p-2.5 rounded-xl border border-white/5">
                <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <FiShare size={16} />
                </div>
                <span>
                  1. Tap the <strong className="text-white">Share</strong> button at the bottom of Safari.
                </span>
              </li>
              <li className="flex items-center gap-3 bg-white/5 p-2.5 rounded-xl border border-white/5">
                <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                  <FiPlusSquare size={16} />
                </div>
                <span>
                  2. Scroll down and select <strong className="text-white">Add to Home Screen</strong>.
                </span>
              </li>
            </ol>

            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs py-2.5 rounded-xl transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

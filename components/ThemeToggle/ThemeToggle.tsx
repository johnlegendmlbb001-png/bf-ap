"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<string>("light");

  // Load stored theme on mount without overriding active theme
  useEffect(() => {
    const currentAttr = document.documentElement.getAttribute("data-theme");
    const stored = localStorage.getItem("theme");
    const active = (stored === "dark" || stored === "light")
      ? stored
      : (currentAttr === "dark" || currentAttr === "light")
        ? currentAttr
        : "light";

    setTheme(active);
    document.documentElement.setAttribute("data-theme", active);

    const observer = new MutationObserver(() => {
      const updated = document.documentElement.getAttribute("data-theme");
      if (updated === "dark" || updated === "light") {
        setTheme(updated);
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  // Toggle theme handler
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    try {
      localStorage.setItem("theme", newTheme);
    } catch {}
    document.documentElement.setAttribute("data-theme", newTheme);
  };

  const isDark = theme === "dark";

  return (
    <div className="relative z-50">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleTheme}
        className="relative flex items-center justify-center p-1 rounded-full border border-[var(--border)] bg-[var(--card)]/50 hover:bg-[var(--foreground)]/5 backdrop-blur-md transition-all duration-300 shadow-sm group"
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        <div className="relative flex items-center justify-center w-7 h-7 rounded-full overflow-hidden transition-all duration-300 bg-[var(--foreground)]/5 text-[var(--foreground)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={theme}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-xs flex items-center justify-center"
            >
              {isDark ? "🌙" : "☀️"}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.button>
    </div>
  );
}

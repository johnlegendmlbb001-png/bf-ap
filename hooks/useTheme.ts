"use client";

import { useState, useEffect } from "react";

export function useTheme(): "dark" | "light" {
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    const getCurrentTheme = (): "dark" | "light" => {
      if (typeof document === "undefined") return "light";
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "light") return "light";
      if (attr === "dark") return "dark";
      const stored = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
      if (stored === "light") return "light";
      if (stored === "dark") return "dark";
      return "light";
    };

    setTheme(getCurrentTheme());

    const observer = new MutationObserver(() => {
      setTheme(getCurrentTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  return theme;
}

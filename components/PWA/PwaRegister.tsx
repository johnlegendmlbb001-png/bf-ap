"use client";

import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      process.env.NODE_ENV === "production"
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          console.log("BlueBuff PWA ServiceWorker registered with scope:", reg.scope);
        })
        .catch((err) => {
          console.error("BlueBuff PWA ServiceWorker registration failed:", err);
        });
    }
  }, []);

  return null;
}

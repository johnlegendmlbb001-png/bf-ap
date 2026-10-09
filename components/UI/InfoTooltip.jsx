"use client";

import { useState, useRef, useEffect } from "react";
import { Info, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function InfoTooltip({ title, content, className = "" }) {
    const [open, setOpen] = useState(false);
    const popoverRef = useRef(null);

    // Close on click outside or escape
    useEffect(() => {
        if (!open) return;
        const handleClickOutside = (e) => {
            if (popoverRef.current && !popoverRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    return (
        <div className={`relative inline-flex items-center ${className}`} ref={popoverRef}>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(!open);
                }}
                className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    open
                        ? "bg-[var(--accent)] text-white shadow-xs"
                        : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/10"
                }`}
                title="Click for info"
                aria-label="Info"
            >
                <Info size={11} />
            </button>

            <AnimatePresence>
                {open && (
                    <>
                        {/* Mobile Modal Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[9990] sm:hidden"
                            onClick={() => setOpen(false)}
                        />

                        {/* Mobile Centered/Bottom Modal + Desktop Anchored Popover */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                            transition={{ duration: 0.15 }}
                            className="fixed sm:absolute left-4 right-4 sm:left-0 sm:right-auto bottom-6 sm:bottom-full sm:mb-2 z-[9999] sm:z-50 sm:w-72 p-4 sm:p-3 rounded-2xl sm:rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-2xl text-left pointer-events-auto max-w-sm sm:max-w-none mx-auto sm:mx-0"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border)]/70">
                                <span className="text-xs sm:text-[11px] font-bold text-[var(--foreground)] flex items-center gap-1.5">
                                    <Info size={13} className="text-[var(--accent)]" />
                                    {title || "Information"}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="w-6 h-6 sm:w-5 sm:h-5 rounded-md flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--background)] transition-colors"
                                    aria-label="Close"
                                >
                                    <X size={13} />
                                </button>
                            </div>
                            <p className="text-xs sm:text-[10.5px] leading-relaxed text-[var(--muted)] font-normal">
                                {content}
                            </p>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

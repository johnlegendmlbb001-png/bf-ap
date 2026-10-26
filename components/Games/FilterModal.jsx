"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, SlidersHorizontal, LayoutGrid, List, Layers, Flame, Gamepad2 } from "lucide-react";

export default function FilterModal({
  open,
  onClose,
  sort,
  setSort,
  hideOOS,
  setHideOOS,
  activeTab,
  setActiveTab,
  viewMode,
  setViewMode,
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full sm:max-w-sm bg-[var(--card)] border border-[var(--border)] sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-[var(--accent)] shrink-0" />
                <h3 className="text-sm font-bold tracking-tight text-[var(--foreground)]">
                  Filter &amp; Sort
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-lg hover:bg-[var(--foreground)]/5 flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 space-y-4">
              
              {/* Category Segmented Bar */}
              <div>
                <p className="text-[11px] font-semibold text-[var(--muted)] mb-1.5 uppercase tracking-wider">
                  Category
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]/70">
                  {[
                    { id: "all", label: "All", icon: Layers, color: "text-[var(--foreground)]" },
                    { id: "mlbb", label: "MLBB", icon: Flame, color: "text-amber-500 fill-amber-500/20" },
                    { id: "others", label: "Others", icon: Gamepad2, color: "text-[var(--accent)]" },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = activeTab === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveTab(cat.id)}
                        className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]/70 font-bold"
                            : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50"
                        }`}
                      >
                        <Icon size={13} className={cat.color} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* View Layout & Sort in 2 Columns */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* View Mode */}
                <div>
                  <p className="text-[11px] font-semibold text-[var(--muted)] mb-1.5 uppercase tracking-wider">
                    Layout
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]/70">
                    {[
                      { id: "grid", icon: LayoutGrid, label: "Grid" },
                      { id: "list", icon: List, label: "List" },
                    ].map((mode) => {
                      const Icon = mode.icon;
                      const isSelected = viewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setViewMode(mode.id)}
                          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]/70 font-bold"
                              : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50"
                          }`}
                        >
                          <Icon size={13} />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <p className="text-[11px] font-semibold text-[var(--muted)] mb-1.5 uppercase tracking-wider">
                    Sort
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]/70">
                    {[
                      { id: "az", label: "A-Z" },
                      { id: "za", label: "Z-A" },
                    ].map((option) => {
                      const isSelected = sort === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSort(option.id)}
                          className={`py-2 rounded-lg text-xs font-semibold transition-all text-center cursor-pointer ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]/70 font-bold"
                              : "text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Status Section (Hide Out of Stock) */}
              <div
                onClick={() => setHideOOS(!hideOOS)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border cursor-pointer transition-all ${
                  hideOOS
                    ? "border-[var(--accent)]/50 bg-[var(--accent)]/5"
                    : "border-[var(--border)] bg-[var(--background)]/60 hover:border-[var(--muted)]/40"
                }`}
              >
                <div>
                  <span className={`text-xs font-semibold block leading-tight ${hideOOS ? "text-[var(--accent)]" : "text-[var(--foreground)]"}`}>
                    Hide Out of Stock
                  </span>
                  <span className="text-[11px] text-[var(--muted)] mt-0.5 block">
                    Only show available games
                  </span>
                </div>

                <div className={`w-8 h-4.5 rounded-full transition-colors p-0.5 flex items-center ${hideOOS ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}>
                  <motion.div
                    animate={{ x: hideOOS ? 14 : 0 }}
                    transition={{ duration: 0.15 }}
                    className="w-3.5 h-3.5 bg-white rounded-full shadow-xs"
                  />
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-[var(--background)] border-t border-[var(--border)] flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSort("az");
                  setHideOOS(false);
                  setActiveTab("all");
                  setViewMode("grid");
                }}
                className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)] transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-[var(--accent)] hover:brightness-105 active:scale-[0.99] text-white text-xs font-bold transition-all text-center shadow-xs cursor-pointer"
              >
                Apply
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

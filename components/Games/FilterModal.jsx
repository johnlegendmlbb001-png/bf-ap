"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiFilter, FiGrid, FiList, FiZap, FiPackage, FiLayers } from "react-icons/fi";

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

          {/* Compact Modal Container */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="relative w-full sm:max-w-sm bg-[var(--card)] border border-[var(--border)] sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border)] bg-[var(--foreground)]/[0.02]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center">
                  <FiFilter size={14} />
                </div>
                <h3 className="text-xs font-black uppercase tracking-wider text-[var(--foreground)]">
                  Filter &amp; Sort
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg hover:bg-[var(--foreground)]/10 flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <FiX size={15} />
              </button>
            </div>

            {/* Compact Body */}
            <div className="p-4 space-y-3.5">
              
              {/* Category Segmented Bar */}
              <div>
                <p className="text-[9px] font-black uppercase tracking-wider text-[var(--muted)] mb-1.5">
                  Category
                </p>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                  {[
                    { id: "all", label: "All", icon: FiLayers },
                    { id: "mlbb", label: "MLBB", icon: FiZap },
                    { id: "others", label: "Others", icon: FiPackage },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    const isSelected = activeTab === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setActiveTab(cat.id)}
                        className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                          isSelected
                            ? "bg-[var(--card)] text-[var(--accent)] shadow-sm border border-[var(--border)]"
                            : "text-[var(--muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        <Icon size={12} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* View Layout & Sort in 2 Columns */}
              <div className="grid grid-cols-2 gap-2">
                {/* View Mode */}
                <div>
                  <p className="text-[9px] font-black uppercase tracking-wider text-[var(--muted)] mb-1.5">
                    Layout
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    {[
                      { id: "grid", icon: FiGrid, label: "Grid" },
                      { id: "list", icon: FiList, label: "List" },
                    ].map((mode) => {
                      const Icon = mode.icon;
                      const isSelected = viewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          onClick={() => setViewMode(mode.id)}
                          className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--accent)] shadow-sm border border-[var(--border)]"
                              : "text-[var(--muted)] hover:text-[var(--foreground)]"
                          }`}
                        >
                          <Icon size={12} />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <p className="text-[9px] font-black uppercase tracking-wider text-[var(--muted)] mb-1.5">
                    Sort
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    {[
                      { id: "az", label: "A-Z" },
                      { id: "za", label: "Z-A" },
                    ].map((option) => {
                      const isSelected = sort === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => setSort(option.id)}
                          className={`py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all text-center ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--accent)] shadow-sm border border-[var(--border)]"
                              : "text-[var(--muted)] hover:text-[var(--foreground)]"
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
                className={`flex items-center justify-between px-3 py-2 rounded-xl border cursor-pointer transition-all ${
                  hideOOS
                    ? "border-[var(--accent)]/40 bg-[var(--accent)]/10"
                    : "border-[var(--border)] bg-[var(--background)] hover:border-white/10"
                }`}
              >
                <div>
                  <span className={`text-[11px] font-black uppercase tracking-wider block leading-tight ${hideOOS ? "text-[var(--accent)]" : "text-[var(--foreground)]"}`}>
                    Hide Out of Stock
                  </span>
                  <span className="text-[8.5px] font-medium text-[var(--muted)]">
                    Only available games
                  </span>
                </div>

                <div className={`w-9 h-5 rounded-full transition-colors p-0.5 flex items-center ${hideOOS ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}>
                  <motion.div
                    animate={{ x: hideOOS ? 16 : 0 }}
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </div>
              </div>

            </div>

            {/* Compact Footer */}
            <div className="px-4 py-2.5 bg-[var(--foreground)]/[0.02] border-t border-[var(--border)] flex items-center gap-2">
              <button
                onClick={() => {
                  setSort("az");
                  setHideOOS(false);
                  setActiveTab("all");
                  setViewMode("grid");
                }}
                className="px-3 py-2 rounded-xl border border-[var(--border)] text-[9.5px] font-black uppercase tracking-wider text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2 rounded-xl bg-[var(--accent)] text-white dark:text-black font-black uppercase tracking-wider text-[11px] shadow-md shadow-purple-500/20 hover:brightness-110 active:scale-95 transition-all text-center"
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

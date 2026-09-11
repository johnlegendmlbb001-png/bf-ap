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
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full sm:max-w-sm bg-[var(--card)] border border-[var(--border)] sm:rounded-xl rounded-t-xl shadow-xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                  <FiFilter size={13} />
                </div>
                <h3 className="text-xs font-semibold text-[var(--foreground)]">
                  Filter &amp; Sort
                </h3>
              </div>
              <button
                onClick={onClose}
                className="w-6 h-6 rounded-md hover:bg-[var(--foreground)]/5 flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
              >
                <FiX size={14} />
              </button>
            </div>

            {/* Compact Body */}
            <div className="p-4 space-y-4">
              
              {/* Category Segmented Bar */}
              <div>
                <p className="text-[11px] font-medium text-[var(--muted)] mb-1.5">
                  Category
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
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
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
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
              <div className="grid grid-cols-2 gap-2.5">
                {/* View Mode */}
                <div>
                  <p className="text-[11px] font-medium text-[var(--muted)] mb-1.5">
                    Layout
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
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
                          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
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
                  <p className="text-[11px] font-medium text-[var(--muted)] mb-1.5">
                    Sort
                  </p>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                    {[
                      { id: "az", label: "A-Z" },
                      { id: "za", label: "Z-A" },
                    ].map((option) => {
                      const isSelected = sort === option.id;
                      return (
                        <button
                          key={option.id}
                          onClick={() => setSort(option.id)}
                          className={`py-1.5 rounded-md text-xs font-medium transition-all text-center ${
                            isSelected
                              ? "bg-[var(--card)] text-[var(--foreground)] shadow-xs border border-[var(--border)]"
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
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${
                  hideOOS
                    ? "border-[var(--accent)]/50 bg-[var(--accent)]/5"
                    : "border-[var(--border)] bg-[var(--background)] hover:border-[var(--muted)]/40"
                }`}
              >
                <div>
                  <span className={`text-xs font-medium block leading-tight ${hideOOS ? "text-[var(--accent)]" : "text-[var(--foreground)]"}`}>
                    Hide Out of Stock
                  </span>
                  <span className="text-[11px] text-[var(--muted)]">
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

            {/* Compact Footer */}
            <div className="px-4 py-3 bg-[var(--background)] border-t border-[var(--border)] flex items-center gap-2">
              <button
                onClick={() => {
                  setSort("az");
                  setHideOOS(false);
                  setActiveTab("all");
                  setViewMode("grid");
                }}
                className="px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)] transition-colors"
              >
                Reset
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-all text-center"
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

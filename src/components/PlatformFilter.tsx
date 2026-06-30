import { Search, X } from "lucide-react";
import type { Platform } from "@/types";
import { PLATFORMS } from "@/utils/dataHelpers";

interface PlatformFilterProps {
  selected: Platform;
  onChange: (platform: Platform) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

// Brand-accurate custom SVGs for social media platforms
const PlatformIcons = {
  instagram: (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  ),
  youtube: (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.508a3.003 3.003 0 00-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 002.11 2.11C4.482 20.455 12 20.455 12 20.455s7.518 0 9.388-.508a3.003 3.003 0 002.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  tiktok: (
    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
      <path d="M12.525.02c1.31-.03 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.74-3.99-1.72-.08-.07-.15-.15-.22-.23v6.56c0 1.98-.45 4.02-1.8 5.48-1.46 1.58-3.76 2.37-5.91 2.08-2.6-.35-4.89-2.32-5.46-4.89-.74-3.37 1.05-7.1 4.5-7.78.69-.14 1.4-.15 2.11-.08v4.05c-1-.2-2.1.1-2.73.93-.68.89-.53 2.25.33 2.97.83.69 2.13.56 2.8-.31.28-.37.42-.83.41-1.3V.02z" />
    </svg>
  ),
};

const PlatformColors = {
  instagram: "bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white shadow-pink-500/25 border-transparent",
  youtube: "bg-red-600 text-white shadow-red-600/25 border-transparent",
  tiktok: "bg-gray-900 dark:bg-gray-800 text-white shadow-black/25 border-transparent",
};

const PlatformLabels = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
};

export function PlatformFilter({
  selected,
  onChange,
  searchQuery,
  onSearchChange,
}: PlatformFilterProps) {
  return (
    <div className="w-full flex flex-col md:flex-row gap-4 items-center mb-6">
      {/* Platform Buttons */}
      <div className="flex gap-2 p-1.5 bg-gray-100 dark:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-gray-800/80 w-full md:w-auto overflow-x-auto justify-start select-none">
        {PLATFORMS.map((p) => {
          const isSelected = selected === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold rounded-lg border transition-all duration-300 ${
                isSelected
                  ? PlatformColors[p] + " shadow-md scale-105"
                  : "bg-transparent text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-200/50 dark:hover:bg-gray-800/40"
              }`}
            >
              {PlatformIcons[p]}
              <span>{PlatformLabels[p]}</span>
            </button>
          );
        })}
      </div>

      {/* Search Input Box */}
      <div className="relative w-full flex-1 max-w-md">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
          <Search className="w-4 h-4" />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search by username or name in ${PlatformLabels[selected]}...`}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950/60 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all text-gray-900 dark:text-white"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

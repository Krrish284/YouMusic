"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface SearchBarProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
  loading?: boolean;
  size?: "hero" | "compact";
}

export function SearchBar({
  initialQuery = "",
  onSearch,
  loading = false,
  size = "hero",
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (onSearch) {
      onSearch(trimmed);
    } else {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const isHero = size === "hero";

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full ${isHero ? "max-w-2xl mx-auto" : "max-w-xl"}`}
    >
      <div
        className={`relative glow-ring glow-ring-focus rounded-2xl transition-all duration-300 ${
          isHero ? "glass-panel" : "glass-panel !bg-surface-3"
        }`}
      >
        <div className="flex items-center">
          <svg
            className={`absolute left-4 text-zinc-500 ${
              isHero ? "w-5 h-5" : "w-4 h-4"
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for a song, artist, or video..."
            className={`w-full bg-transparent text-white placeholder-zinc-500 outline-none ${
              isHero
                ? "pl-12 pr-32 py-5 text-lg"
                : "pl-10 pr-24 py-3.5 text-sm"
            }`}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className={`absolute right-2 btn-primary !rounded-xl disabled:opacity-40 disabled:cursor-not-allowed ${
              isHero ? "!px-6 !py-2.5" : "!px-4 !py-2 text-sm"
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="opacity-25"
                  />
                  <path
                    d="M4 12a8 8 0 018-8"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                Searching
              </span>
            ) : (
              "Search"
            )}
          </button>
        </div>
      </div>
    </motion.form>
  );
}

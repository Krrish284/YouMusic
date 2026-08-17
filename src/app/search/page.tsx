"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SearchBar } from "@/components/SearchBar";
import { ResultCard } from "@/components/ResultCard";
import { VideoPlayer } from "@/components/VideoPlayer";
import { searchMusic } from "@/lib/api";
import type { SearchResult } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [query, setQuery] = useState(initialQuery);

  const doSearch = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    setQuery(q);
    try {
      const data = await searchMusic(q);
      setResults(data.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery) doSearch(initialQuery);
  }, [initialQuery, doSearch]);

  return (
    <div className="min-h-dvh pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <SearchBar
            initialQuery={query}
            onSearch={doSearch}
            loading={loading}
            size="compact"
          />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading && results.length === 0 && (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="card-base">
                <div className="flex gap-4">
                  <div className="w-48 aspect-video rounded-xl bg-surface-3 animate-pulse" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 bg-surface-3 rounded animate-pulse w-3/4" />
                    <div className="h-4 bg-surface-3 rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-surface-3 rounded animate-pulse w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs text-zinc-600 mb-4">
              {results.length} results for &ldquo;{query}&rdquo;
            </p>
            {results.map((result, i) => (
              <ResultCard
                key={result.id}
                result={result}
                index={i}
                onSelect={setSelected}
              />
            ))}
          </div>
        )}

        {!loading && results.length === 0 && query && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <p className="text-zinc-500 text-lg">No results found</p>
            <p className="text-zinc-600 text-sm mt-1">
              Try a different search term
            </p>
          </motion.div>
        )}

        {!loading && !query && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-surface-3 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-zinc-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <p className="text-zinc-500 text-lg">Search for music</p>
            <p className="text-zinc-600 text-sm mt-1">
              Type a song name, artist, or video URL above
            </p>
          </motion.div>
        )}
      </div>

      {selected && (
        <VideoPlayer result={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh pt-24 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

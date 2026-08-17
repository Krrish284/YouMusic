"use client";

import { motion } from "framer-motion";
import type { SearchResult } from "@/types";
import { formatDuration, formatViews } from "@/lib/utils";

interface ResultCardProps {
  result: SearchResult;
  index: number;
  onSelect: (result: SearchResult) => void;
}

export function ResultCard({ result, index, onSelect }: ResultCardProps) {
  return (
    <motion.button
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{
        delay: index * 0.08,
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1],
      }}
      onClick={() => onSelect(result)}
      className="card-base w-full text-left group cursor-pointer"
    >
      <div className="flex gap-4">
        <div className="relative w-40 sm:w-48 aspect-video rounded-xl overflow-hidden bg-surface-3 flex-shrink-0">
          {result.thumbnail ? (
            <img
              src={result.thumbnail}
              alt={result.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600">
              <svg
                className="w-8 h-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <polygon points="5,3 19,12 5,21" />
              </svg>
            </div>
          )}
          {result.duration != null && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-xs text-white px-1.5 py-0.5 rounded font-mono">
              {formatDuration(result.duration)}
            </span>
          )}
          <div className="absolute inset-0 bg-brand-600/0 group-hover:bg-brand-600/10 transition-colors duration-300 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <svg
                className="w-5 h-5 text-white ml-0.5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="5,3 19,12 5,21" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0 py-1">
          <h3 className="text-white font-medium text-sm sm:text-base leading-snug line-clamp-2 mb-1.5 group-hover:text-brand-300 transition-colors">
            {result.title}
          </h3>
          {result.channel && (
            <p className="text-zinc-500 text-xs sm:text-sm mb-1">
              {result.channel}
            </p>
          )}
          <div className="flex items-center gap-3 text-xs text-zinc-600">
            {result.view_count != null && (
              <span>{formatViews(result.view_count)} views</span>
            )}
            {result.duration != null && (
              <span>{formatDuration(result.duration)}</span>
            )}
          </div>
        </div>
      </div>
    </motion.button>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SearchResult, FormatInfo, FormatsResponse } from "@/types";
import { getFormats, streamContent } from "@/lib/api";
import { formatDuration, formatFileSize } from "@/lib/utils";

interface VideoPlayerProps {
  result: SearchResult;
  onClose: () => void;
}

export function VideoPlayer({ result, onClose }: VideoPlayerProps) {
  const [formats, setFormats] = useState<FormatInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data: FormatsResponse = await getFormats(result.url);
        if (!cancelled) {
          setFormats(data.formats);
          if (data.formats.length > 0) {
            setSelectedFormat(data.formats[0].format_id);
          }
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load formats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [result.url]);

  const handleStream = async () => {
    if (!selectedFormat) return;
    setStreaming(true);
    setError(null);
    try {
      const res = await streamContent(result.url, selectedFormat);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || "Stream failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setVideoSrc(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Stream failed");
    } finally {
      setStreaming(false);
    }
  };

  useEffect(() => {
    return () => {
      if (videoSrc) URL.revokeObjectURL(videoSrc);
    };
  }, [videoSrc]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="glass-panel rounded-3xl w-full max-w-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative aspect-video bg-surface-3">
            {videoSrc ? (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            ) : (
              <>
                {result.thumbnail && (
                  <img
                    src={result.thumbnail}
                    alt={result.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <button
                    onClick={handleStream}
                    disabled={streaming || !selectedFormat}
                    className="btn-primary !px-8 !py-3 !rounded-full flex items-center gap-2"
                  >
                    {streaming ? (
                      <>
                        <svg
                          className="animate-spin w-5 h-5"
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
                        Loading stream...
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-5 h-5"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <polygon points="5,3 19,12 5,21" />
                        </svg>
                        Play
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="p-6">
            <h2 className="text-white font-display font-semibold text-lg mb-2">
              {result.title}
            </h2>
            <div className="flex items-center gap-4 text-sm text-zinc-500 mb-4">
              {result.channel && <span>{result.channel}</span>}
              {result.duration != null && (
                <span>{formatDuration(result.duration)}</span>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-sm text-red-400">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-10 rounded-lg bg-surface-3 animate-pulse"
                  />
                ))}
              </div>
            ) : formats.length > 0 ? (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                <p className="text-xs text-zinc-600 mb-2 font-medium uppercase tracking-wider">
                  Available formats (pre-muxed)
                </p>
                {formats.map((fmt) => (
                  <button
                    key={fmt.format_id}
                    onClick={() => setSelectedFormat(fmt.format_id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedFormat === fmt.format_id
                        ? "bg-brand-600/20 border border-brand-500/30 text-white"
                        : "bg-surface-3 border border-transparent text-zinc-400 hover:bg-surface-4"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-xs">{fmt.ext}</span>
                      <span>{fmt.resolution || "N/A"}</span>
                      {fmt.fps && <span className="text-zinc-600">{fmt.fps}fps</span>}
                    </span>
                    {fmt.filesize != null && (
                      <span className="text-zinc-600 text-xs">
                        {formatFileSize(fmt.filesize)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-zinc-500 text-sm">
                No pre-muxed formats available for this video.
              </p>
            )}

            <button
              onClick={onClose}
              className="mt-4 w-full btn-ghost text-sm text-zinc-500 hover:text-white"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { getDownloadHistory, getDownloadCount } from "@/lib/api";
import type { DownloadLog } from "@/types";
import { formatDuration } from "@/lib/utils";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [downloads, setDownloads] = useState<DownloadLog[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const [dl, count] = await Promise.all([
          getDownloadHistory(),
          getDownloadCount(),
        ]);
        setDownloads(dl);
        setTotalCount(count.count);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-dvh flex items-center justify-center pt-16">
        <div className="animate-spin w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh pt-24 pb-16 px-6">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Dashboard
          </h1>
          <p className="text-zinc-500 mb-8">
            {totalCount} total streams &middot; {user.email}
          </p>
        </motion.div>

        <div className="glass-panel rounded-3xl p-6">
          <h2 className="font-display font-semibold text-white mb-4">
            Recent Streams
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-surface-3 animate-pulse" />
              ))}
            </div>
          ) : downloads.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-zinc-500">No streams yet</p>
              <button
                onClick={() => router.push("/search")}
                className="btn-primary mt-4 text-sm"
              >
                Start searching
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {downloads.map((dl, i) => (
                <motion.div
                  key={dl.id}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-3 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-surface-4 flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-5 h-5 text-brand-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <polygon points="5,3 19,12 5,21" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {dl.title}
                    </p>
                    <p className="text-zinc-600 text-xs">
                      {dl.format_id} &middot;{" "}
                      {new Date(dl.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {dl.duration != null && (
                    <span className="text-zinc-600 text-xs font-mono">
                      {formatDuration(dl.duration)}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

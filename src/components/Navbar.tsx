"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { motion } from "framer-motion";

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/[0.04]"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="10,8 16,12 10,16" fill="white" stroke="none" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg text-white">
            YouMusic
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/search" className="btn-ghost text-sm">
                Search
              </Link>
              <Link href="/dashboard" className="btn-ghost text-sm">
                Dashboard
              </Link>
              <span className="text-sm text-zinc-500 hidden sm:inline">
                {user.email}
              </span>
              <button
                onClick={() => logout()}
                className="btn-ghost text-sm text-zinc-500 hover:text-red-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost text-sm">
                Log in
              </Link>
              <Link href="/signup" className="btn-primary text-sm !px-4 !py-2">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { signup, login } from "@/lib/api";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { refresh } = useAuth();
  const router = useRouter();

  const isSignup = mode === "signup";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isSignup) {
        await signup(email, password);
      } else {
        await login(email, password);
      }
      await refresh();
      router.push("/search");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md"
    >
      <div className="glass-panel rounded-3xl p-8">
        <h1 className="font-display text-2xl font-bold text-white mb-2 text-center">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-zinc-500 text-sm text-center mb-8">
          {isSignup
            ? "Start streaming in high definition"
            : "Log in to access your downloads"}
        </p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-6 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5 font-medium uppercase tracking-wider">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="input-base"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1.5 font-medium uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Min. 8 characters"
              className="input-base"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary !py-3.5 mt-2 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isSignup
              ? "Create account"
              : "Log in"}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-500 mt-6">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <a href="/login" className="text-brand-400 hover:text-brand-300">
                Log in
              </a>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <a href="/signup" className="text-brand-400 hover:text-brand-300">
                Sign up
              </a>
            </>
          )}
        </p>
      </div>
    </motion.div>
  );
}

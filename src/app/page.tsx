"use client";

import { HeroScene } from "@/components/HeroScene";
import { SearchBar } from "@/components/SearchBar";

export default function HomePage() {
  return (
    <div className="relative">
      <HeroScene />
      <div className="absolute bottom-16 sm:bottom-24 left-0 right-0 z-10 px-6">
        <SearchBar size="hero" />
        <p className="text-center text-zinc-600 text-xs mt-4">
          Powered by high-definition streaming — no downloads, no waiting
        </p>
      </div>
    </div>
  );
}

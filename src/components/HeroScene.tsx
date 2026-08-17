"use client";

import { useRef, useEffect, useMemo } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
}

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.85]);

  const particles = useMemo<Particle[]>(() => {
    const arr: Particle[] = [];
    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 120 + Math.random() * 180;
      arr.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: (Math.random() - 0.5) * 200,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: 1 + Math.random() * 2,
        opacity: 0.2 + Math.random() * 0.6,
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    let time = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      time += 0.005;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        const wobble = Math.sin(time + i * 0.1) * 0.5;
        const px = cx + p.x + wobble;
        const py = cy + p.y + Math.cos(time + i * 0.15) * 0.5;
        const depth = (p.z + 100) / 200;
        const scale2 = 0.5 + depth * 0.5;
        const alpha = p.opacity * scale2;

        ctx.beginPath();
        ctx.arc(px, py, p.size * scale2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92, 124, 250, ${alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const qx = cx + q.x + Math.sin(time + j * 0.1) * 0.5;
          const qy = cy + q.y + Math.cos(time + j * 0.15) * 0.5;
          const dist = Math.hypot(px - qx, py - qy);
          if (dist < 80) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(qx, qy);
            ctx.strokeStyle = `rgba(92, 124, 250, ${0.06 * (1 - dist / 80)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      const ringRadii = [140, 220, 310];
      ringRadii.forEach((r, idx) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.35, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(92, 124, 250, ${0.04 + Math.sin(time + idx) * 0.02})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 200);
      glow.addColorStop(0, "rgba(92, 124, 250, 0.08)");
      glow.addColorStop(1, "rgba(92, 124, 250, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      animFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", resize);
    };
  }, [particles]);

  return (
    <motion.div
      ref={containerRef}
      style={{ opacity, scale }}
      className="relative w-full h-dvh flex items-center justify-center overflow-hidden"
    >
      <div className="absolute inset-0 hero-gradient grid-bg" />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ filter: "blur(0.5px)" }}
      />

      <div className="absolute w-[500px] h-[500px] rounded-full animate-glow-pulse"
        style={{
          background: "radial-gradient(circle, rgba(92,124,250,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 text-center px-6 max-w-3xl">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight mb-6">
            <span className="text-gradient">Search.</span>{" "}
            <span className="text-white">Stream.</span>{" "}
            <span className="text-gradient">Experience.</span>
          </h1>
          <p className="text-lg sm:text-xl text-zinc-400 max-w-xl mx-auto mb-10 leading-relaxed">
            Find any song or video. High-definition streaming with zero friction.
            Powered by immersive 3D visuals.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}

"use client";

import { useEffect, useState } from "react";

interface Particle {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

export default function GoldParticles({ count = 18 }: { count?: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const generated: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.round(((i * 53) % 94) + 3)}%`,
      top: `${Math.round(((i * 37) % 86) + 7)}%`,
      size: (i % 3) + 1.5,
      duration: 5 + (i % 5) * 1.4,
      delay: (i % 6) * 0.7,
      opacity: 0.22 + (i % 4) * 0.08,
    }));
    setParticles(generated);
  }, [count]);

  if (particles.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-[#D4AF37]"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animation: `aathiraiFloat ${p.duration}s ease-in-out ${p.delay}s infinite alternate`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes aathiraiFloat {
          0% {
            transform: translateY(0px) scale(0.9);
            opacity: 0.14;
          }
          50% {
            opacity: 0.45;
          }
          100% {
            transform: translateY(-22px) scale(1.15);
            opacity: 0.16;
          }
        }
      `}</style>
    </div>
  );
}

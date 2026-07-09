"use client";

import { useEffect, useState } from "react";

interface CalorieRingProps {
  current: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export default function CalorieRing({
  current,
  goal,
  size = 200,
  strokeWidth = 14,
}: CalorieRingProps) {
  const [animatedCurrent, setAnimatedCurrent] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setAnimatedCurrent(current), 150);
    return () => clearTimeout(timer);
  }, [current]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = goal > 0 ? Math.min(animatedCurrent / goal, 1) : 0;
  const offset = circumference - pct * circumference;
  const isOver = current > goal;
  const remaining = Math.max(goal - current, 0);

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Decorative orbiting dot */}
      <div
        className="absolute anim-orbit opacity-30"
        style={{ width: size + 40, height: size + 40 }}
      >
        <div className="w-2 h-2 rounded-full bg-emerald-300 shadow-lg shadow-emerald-400/50" />
      </div>

      {/* Outer glow */}
      <div
        className="absolute rounded-full anim-glow-pulse"
        style={{
          width: size + 20,
          height: size + 20,
          background: isOver
            ? "radial-gradient(circle, rgba(244,63,94,0.15) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)",
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="calorie-ring"
        style={{ transform: "rotate(-90deg)" }}
      >
        {/* Background track with subtle gradient */}
        <defs>
          <linearGradient id="trackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
          </linearGradient>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="40%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
          <linearGradient id="overGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#f43f5e" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Track dots */}
        {Array.from({ length: 60 }).map((_, i) => {
          const angle = (i / 60) * 360;
          const rad = (angle * Math.PI) / 180;
          const cx = size / 2 + radius * Math.cos(rad);
          const cy = size / 2 + radius * Math.sin(rad);
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={0.8}
              fill="rgba(255,255,255,0.08)"
            />
          );
        })}

        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#trackGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isOver ? "url(#overGrad)" : "url(#progressGrad)"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter="url(#glow)"
          className="anim-ring-fill"
          style={{
            transition: "stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        {/* Inner subtle ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - strokeWidth / 2 - 6}
          fill="none"
          stroke="rgba(255,255,255,0.03)"
          strokeWidth={1}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p
          className={`text-[42px] font-black tabular transition-colors duration-500 leading-none ${
            isOver ? "text-rose-300" : "text-white"
          } ${mounted ? "anim-bounce-in" : ""}`}
        >
          {Math.round(current)}
        </p>
        <p className="text-white/40 text-[11px] font-medium mt-1.5">из {goal} ккал</p>
        <div className="mt-2.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/10">
          <p className="text-white/60 text-[11px] font-semibold">
            {isOver
              ? `+${Math.round(current - goal)}`
              : `${Math.round(remaining)} осталось`}
          </p>
        </div>
      </div>
    </div>
  );
}

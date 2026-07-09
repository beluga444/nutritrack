"use client";

interface ProgressBarProps {
  current: number;
  goal: number;
  label: string;
  unit?: string;
  color: "emerald" | "sky" | "amber" | "rose" | "violet" | "cyan";
  icon: React.ReactNode;
}

const colorMap = {
  emerald: {
    bg: "bg-emerald-100/60",
    fill: "bg-gradient-to-r from-emerald-400 to-emerald-500",
    text: "text-emerald-700",
    glow: "shadow-emerald-500/25",
    bubble: "bg-gradient-to-br from-emerald-400 to-emerald-600",
    ring: "ring-emerald-500/20",
  },
  sky: {
    bg: "bg-sky-100/60",
    fill: "bg-gradient-to-r from-sky-400 to-sky-500",
    text: "text-sky-700",
    glow: "shadow-sky-500/25",
    bubble: "bg-gradient-to-br from-sky-400 to-sky-600",
    ring: "ring-sky-500/20",
  },
  amber: {
    bg: "bg-amber-100/60",
    fill: "bg-gradient-to-r from-amber-400 to-amber-500",
    text: "text-amber-700",
    glow: "shadow-amber-500/25",
    bubble: "bg-gradient-to-br from-amber-400 to-amber-600",
    ring: "ring-amber-500/20",
  },
  rose: {
    bg: "bg-rose-100/60",
    fill: "bg-gradient-to-r from-rose-400 to-rose-500",
    text: "text-rose-700",
    glow: "shadow-rose-500/25",
    bubble: "bg-gradient-to-br from-rose-400 to-rose-600",
    ring: "ring-rose-500/20",
  },
  violet: {
    bg: "bg-violet-100/60",
    fill: "bg-gradient-to-r from-violet-400 to-violet-500",
    text: "text-violet-700",
    glow: "shadow-violet-500/25",
    bubble: "bg-gradient-to-br from-violet-400 to-violet-600",
    ring: "ring-violet-500/20",
  },
  cyan: {
    bg: "bg-cyan-100/60",
    fill: "bg-gradient-to-r from-cyan-400 to-cyan-500",
    text: "text-cyan-700",
    glow: "shadow-cyan-500/25",
    bubble: "bg-gradient-to-br from-cyan-400 to-cyan-600",
    ring: "ring-cyan-500/20",
  },
};

export default function ProgressBar({
  current, goal, label, unit = "г", color, icon,
}: ProgressBarProps) {
  const pct = goal > 0 ? Math.min((current / goal) * 100, 100) : 0;
  const isOver = current > goal;
  const c = colorMap[color];

  return (
    <div className="macro-bubble rounded-2xl bg-white/80 backdrop-blur-sm border border-white/40 p-3.5 shadow-sm hover-lift">
      <div className="flex items-center gap-2.5 mb-2.5">
        <div className={`w-8 h-8 rounded-xl ${c.bubble} flex items-center justify-center shadow-lg ${c.glow} text-white`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className={`text-lg font-black tabular ${isOver ? "text-rose-600" : c.text} transition-colors duration-300`}>
              {Math.round(current)}
            </span>
            <span className="text-[10px] text-slate-300 font-medium">/ {goal}{unit}</span>
          </div>
        </div>
        <span className={`text-[11px] font-black tabular ${pct >= 100 ? "text-rose-500" : "text-slate-300"}`}>
          {Math.round(pct)}%
        </span>
      </div>
      <div className={`h-2 rounded-full ${c.bg} overflow-hidden`}>
        <div
          className={`h-full rounded-full ${isOver ? "bg-gradient-to-r from-rose-400 to-rose-500" : c.fill} transition-all duration-1000 ease-out shadow-sm ${c.glow}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

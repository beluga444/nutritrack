"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, BookOpen, Settings, Apple, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useTelegram } from "@/hooks/useTelegram";

const NAV_ITEMS = [
  { href: "/", label: "Дневник", icon: Home, emoji: "📊" },
  { href: "/history", label: "История", icon: Calendar, emoji: "📈" },
  { href: "/catalog", label: "Каталог", icon: BookOpen, emoji: "🍽️" },
  { href: "/guide", label: "Справка", icon: Sparkles, emoji: "📖" },
  { href: "/settings", label: "Профиль", icon: Settings, emoji: "👤" },
];

export default function Navigation() {
  const pathname = usePathname();
  const { isTelegram, webApp } = useTelegram();
  const [mounted, setMounted] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isTelegram || !webApp) return;
    const backBtn = webApp.BackButton;
    if (pathname !== "/") {
      backBtn.show();
      backBtn.onClick(() => window.history.back());
    } else {
      backBtn.hide();
    }
    return () => { backBtn.hide(); };
  }, [isTelegram, webApp, pathname]);

  // Telegram compact nav
  if (isTelegram) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-gray-100 safe-area-bottom">
        <div className="flex items-center justify-around h-14">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl transition-all duration-300 ${isActive ? "text-emerald-600" : "text-slate-400"}`}
                onClick={() => webApp?.HapticFeedback.selectionChanged()}
              >
                <Icon className={`w-5 h-5 transition-all duration-300 ${isActive ? "scale-110" : ""}`} />
                <span className="text-[9px] font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <>
      {/* Desktop */}
      <header className="hidden md:block sticky top-0 z-40 glass border-b border-white/20">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:shadow-emerald-500/40 transition-all duration-500 group-hover:scale-105">
              <Apple className="w-5 h-5 text-white transition-transform duration-500 group-hover:rotate-12" />
              <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <span className="text-xl font-black text-gradient-emerald">NutriTrack</span>
          </Link>
          <nav className="flex items-center gap-1 bg-white/30 p-1.5 rounded-2xl border border-white/40">
            {NAV_ITEMS.map((item, i) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setHoveredItem(item.href)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 overflow-hidden ${
                    mounted ? "anim-fade-up" : ""
                  } ${isActive ? "stagger-" + (i + 1) : ""} ${
                    isActive
                      ? "bg-white text-emerald-700 shadow-md shadow-emerald-500/10"
                      : "text-slate-500 hover:text-slate-800 hover:bg-white/60"
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-0 bg-gradient-to-r from-emerald-50 to-teal-50 opacity-50" />
                  )}
                  <Icon className={`w-4 h-4 relative z-10 transition-all duration-300 ${isActive ? "scale-110" : ""} ${hoveredItem === item.href && !isActive ? "scale-105" : ""}`} />
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-gray-100/50 safe-area-bottom">
        <div className="flex items-center justify-around h-[72px] px-1 pt-1.5 pb-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-2xl transition-all duration-300"
              >
                <div
                  className={`transition-all duration-400 ${
                    isActive
                      ? "bg-gradient-to-br from-emerald-400 to-teal-500 text-white p-2.5 rounded-2xl shadow-lg shadow-emerald-500/25 -mt-5"
                      : "p-2 text-slate-400"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[9px] font-bold transition-colors duration-300 ${
                    isActive ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-emerald-500 anim-bounce-in" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}

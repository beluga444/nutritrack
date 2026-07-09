"use client";

import { useState } from "react";
import { Download, X, Apple, Smartphone } from "lucide-react";

interface InstallBannerProps {
  onInstall: () => void;
  onDismiss: () => void;
}

export default function InstallBanner({ onInstall, onDismiss }: InstallBannerProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleInstall = () => {
    setIsAnimating(true);
    setTimeout(() => {
      onInstall();
    }, 300);
  };

  return (
    <div
      className={`fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 anim-slide-up ${
        isAnimating ? "opacity-0 translate-y-4" : ""
      } transition-all duration-300`}
    >
      <div className="glass-card rounded-2xl p-4 shadow-xl border border-emerald-100/50">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
            <Apple className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-800">
              Установить NutriTrack
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              Добавьте приложение на главный экран для быстрого доступа и офлайн-работы
            </p>
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={handleInstall}
                className="press-scale flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-shadow"
              >
                <Download className="w-3.5 h-3.5" />
                Установить
              </button>
              <button
                onClick={onDismiss}
                className="press-scale p-2 rounded-xl hover:bg-gray-100 text-slate-400 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// iOS install instructions
export function IOSInstallBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="fixed bottom-24 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 anim-slide-up">
      <div className="glass-card rounded-2xl p-4 shadow-xl border border-emerald-100/50">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
            <Smartphone className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-800">
              Установить NutriTrack
            </h3>
            <div className="text-xs text-slate-400 mt-1 leading-relaxed space-y-1">
              <p>
                1. Нажмите <span className="inline-block px-1.5 py-0.5 bg-slate-100 rounded font-semibold text-slate-600">⬆️</span> (Поделиться)
              </p>
              <p>
                2. Выберите <span className="inline-block px-1.5 py-0.5 bg-slate-100 rounded font-semibold text-slate-600">На экран «Домой»</span>
              </p>
            </div>
            <button
              onClick={onDismiss}
              className="press-scale mt-2 text-xs text-slate-400 hover:text-slate-600 font-semibold transition-colors"
            >
              Понятно
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

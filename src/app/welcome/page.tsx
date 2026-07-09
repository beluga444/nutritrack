"use client";

import { useState } from "react";
import {
  Apple, Sparkles, Key, Loader2, ArrowRight, Shield, Smartphone, Globe,
  Flame, Fish, Droplets, Wheat, Leaf, Footprints, BookOpen, Baby,
} from "lucide-react";
import { useTelegram } from "@/hooks/useTelegram";

export default function WelcomePage() {
  const [mode, setMode] = useState<"choice" | "register" | "login">("choice");
  const [loginCode, setLoginCode] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);

  const handleRegister = async () => {
    setIsLoading(true);
    setError("");
    setMode("register");
    setStep(0);
    try {
      const res = await fetch("/api/auth/register", { method: "POST" });
      const data = await res.json();
      setGeneratedCode(data.code);
      setTimeout(() => setStep(1), 1500);
    } catch { setError("Ошибка при создании профиля"); }
    finally { setIsLoading(false); }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: loginCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); }
      else { window.location.href = "/"; }
    } catch { setError("Ошибка при входе"); }
    finally { setIsLoading(false); }
  };

  const handleContinue = () => { window.location.href = "/"; };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 anim-gradient" />

      {/* Decorative morphing blobs */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-emerald-300/15 anim-morph" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-cyan-300/10 anim-morph" style={{ animationDelay: "2s" }} />
      <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-teal-200/10 anim-morph" style={{ animationDelay: "4s" }} />

      {/* Floating particles */}
      <div className="particle particle-1 w-3 h-3 bg-white/15 rounded-full" style={{ top: "15%", left: "12%" }} />
      <div className="particle particle-2 w-2 h-2 bg-white/10 rounded-full" style={{ top: "25%", left: "75%" }} />
      <div className="particle particle-3 w-2.5 h-2.5 bg-white/10 rounded-full" style={{ top: "65%", left: "85%" }} />
      <div className="particle particle-1 w-1.5 h-1.5 bg-white/15 rounded-full" style={{ top: "80%", left: "20%", animationDelay: "1.5s" }} />
      <div className="particle particle-2 w-2 h-2 bg-white/8 rounded-full" style={{ top: "10%", left: "55%", animationDelay: "3s" }} />
      <div className="particle particle-3 w-3 h-3 bg-white/5 rounded-full" style={{ top: "50%", left: "5%", animationDelay: "2s" }} />

      {/* Decorative lines */}
      <div className="absolute top-24 right-16 w-24 h-px bg-white/8 rotate-45" />
      <div className="absolute bottom-40 left-12 w-20 h-px bg-white/6 -rotate-12" />
      <div className="absolute top-1/2 right-8 w-16 h-px bg-white/5 rotate-30" />

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md">
          {/* Logo & title */}
          <div className="text-center mb-10 anim-fade-up">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-5 anim-float shadow-2xl border border-white/10">
              <Apple className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl font-black text-white mb-2 tracking-tight">NutriTrack</h1>
            <p className="text-emerald-100/60 text-sm font-medium">
              Ваш персональный трекер питания
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              {[
                { icon: Flame, text: "КБЖУ" },
                { icon: Leaf, text: "Клетчатка" },
                { icon: Droplets, text: "Вода" },
                { icon: Footprints, text: "Шаги" },
                { icon: Baby, text: "Беременность" },
              ].map((f, i) => (
                <div
                  key={f.text}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/8 border border-white/5 anim-fade-up stagger-${i + 2}`}
                >
                  <f.icon className="w-3 h-3 text-white/60" />
                  <span className="text-[10px] text-white/50 font-semibold">{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Choice mode */}
          {mode === "choice" && (
            <div className="space-y-3 anim-fade-up stagger-5">
              <button
                onClick={handleRegister}
                className="press-pop w-full p-5 rounded-3xl bg-white text-left hover-lift group shadow-xl shadow-black/10"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:shadow-emerald-500/40 transition-shadow duration-300">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-slate-800">Создать профиль</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Новый анонимный аккаунт — без email и паролей
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </button>

              <button
                onClick={() => setMode("login")}
                className="press-pop w-full p-5 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/15 text-left hover-lift group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center border border-white/10">
                    <Key className="w-6 h-6 text-white/70" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-white">У меня есть код</h3>
                    <p className="text-xs text-emerald-200/40 mt-0.5">
                      Войти с существующим профилем
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                </div>
              </button>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-2 mt-8">
                {[
                  { icon: Shield, text: "Анонимно" },
                  { icon: Smartphone, text: "Любое устройство" },
                  { icon: Globe, text: "Без паролей" },
                ].map((b, i) => (
                  <div key={b.text} className={`text-center p-3 rounded-2xl bg-white/5 border border-white/5 anim-fade-up stagger-${i + 7}`}>
                    <b.icon className="w-5 h-5 text-emerald-200/40 mx-auto mb-1" />
                    <p className="text-[10px] text-emerald-200/30 font-semibold">{b.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Register — loading */}
          {mode === "register" && step === 0 && (
            <div className="text-center anim-fade-up">
              <div className="glass-card rounded-3xl p-10">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20 anim-pulse-glow">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
                <p className="text-sm text-slate-500 font-medium">Создаём профиль...</p>
              </div>
            </div>
          )}

          {/* Register — code shown */}
          {mode === "register" && step === 1 && (
            <div className="anim-scale-in">
              <div className="glass-card rounded-3xl p-6 mb-4">
                <div className="text-center mb-5">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/20 anim-bounce-in">
                    <span className="text-3xl">🎉</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-800">Добро пожаловать!</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    Сохраните код — он нужен для входа с других устройств
                  </p>
                </div>

                <div className="relative p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-dashed border-emerald-200 mb-4">
                  <p className="text-[10px] text-emerald-500 font-bold text-center mb-2 uppercase tracking-widest">Ваш код</p>
                  <p className="text-3xl font-black text-emerald-700 text-center tracking-[0.15em]">{generatedCode}</p>
                  <button
                    onClick={() => navigator.clipboard?.writeText(generatedCode)}
                    className="absolute top-3 right-3 press-pop px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-600 text-xs font-bold hover:bg-emerald-200 transition-colors"
                  >
                    📋 Копировать
                  </button>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100/50">
                  <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                    💡 <strong>Запишите код</strong> — это единственный способ войти с другого устройства
                  </p>
                </div>

                <button
                  onClick={handleContinue}
                  className="press-pop w-full py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/20 mt-4"
                >
                  Начать отслеживание →
                </button>
              </div>
            </div>
          )}

          {/* Login mode */}
          {mode === "login" && (
            <div className="anim-scale-in">
              <div className="glass-card rounded-3xl p-6">
                <button
                  onClick={() => { setMode("choice"); setError(""); }}
                  className="text-sm text-slate-400 hover:text-slate-600 font-medium mb-4 transition-colors"
                >
                  ← Назад
                </button>

                <div className="text-center mb-6">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center mb-3 shadow-lg shadow-sky-500/20">
                    <Key className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-black text-slate-800">Вход по коду</h3>
                  <p className="text-xs text-slate-400 mt-1">Введите код, полученный при регистрации</p>
                </div>

                <div className="mb-4">
                  <input
                    type="text"
                    value={loginCode}
                    onChange={(e) => { setLoginCode(e.target.value.toUpperCase()); setError(""); }}
                    placeholder="ТИГР-7241"
                    className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-center text-2xl font-black tracking-[0.2em] text-slate-800 outline-none focus:ring-2 focus:ring-sky-500/20 border border-slate-100 transition-all duration-300"
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  />
                </div>

                {error && (
                  <div className="p-3 bg-rose-50 rounded-xl mb-4 anim-fade-up border border-rose-100">
                    <p className="text-xs text-rose-600 font-bold text-center">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleLogin}
                  disabled={isLoading || !loginCode.trim()}
                  className="press-pop w-full py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Войти <ArrowRight className="w-4 h-4" /></>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

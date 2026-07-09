"use client";

import { useState, useEffect } from "react";
import { Apple } from "lucide-react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const dotInterval = setInterval(() => setDots(d => (d+1)%4), 400);
    const t1 = setTimeout(() => setFadeOut(true), 1300);
    const t2 = setTimeout(() => setVisible(false), 1800);
    return () => { clearInterval(dotInterval); clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (!visible) return null;

  return (
    <div className={`fixed inset-0 z-[100] bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center transition-all duration-600 ${fadeOut ? "opacity-0 scale-110" : "opacity-100 scale-100"}`}>
      {/* Decorative elements */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-emerald-300/15 rounded-full blur-2xl anim-float-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-cyan-300/10 rounded-full blur-3xl anim-float" />
      <div className="absolute top-1/3 right-1/3 w-20 h-20 bg-teal-200/10 rounded-full blur-xl anim-float-slow" style={{animationDelay:"1s"}} />

      <div className="relative text-center">
        <div className="w-24 h-24 mx-auto rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-6 anim-bounce-in shadow-2xl">
          <Apple className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-black text-white mb-3 anim-fade-up" style={{animationDelay:"0.3s"}}>NutriTrack</h1>
        <p className="text-emerald-200/60 text-sm font-medium anim-fade-up" style={{animationDelay:"0.5s"}}>
          Загрузка{".".repeat(dots)}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTelegram } from "@/hooks/useTelegram";
import { Apple, Loader2 } from "lucide-react";

export default function TelegramEntryPage() {
  const { isTelegram, tgUser, webApp } = useTelegram();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isTelegram || !tgUser) {
      // Not in Telegram — redirect to welcome
      window.location.href = "/welcome";
      return;
    }

    // Authenticate via Telegram
    const authenticate = async () => {
      try {
        const res = await fetch("/api/auth/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            telegramId: tgUser.id,
            firstName: tgUser.first_name,
            lastName: tgUser.last_name,
            username: tgUser.username,
          }),
        });

        const data = await res.json();

        if (data.error) {
          setError(data.error);
          setStatus("error");
          return;
        }

        setStatus("success");

        // Haptic feedback
        webApp?.HapticFeedback.notificationOccurred("success");

        // Redirect to main app
        setTimeout(() => {
          window.location.href = "/";
        }, 600);
      } catch (err) {
        setError("Ошибка подключения");
        setStatus("error");
      }
    };

    authenticate();
  }, [isTelegram, tgUser, webApp]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      <div className="relative text-center">
        {status === "loading" && (
          <div className="anim-fade-up">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 anim-float shadow-2xl">
              <Apple className="w-10 h-10 text-white" />
            </div>
            <Loader2 className="w-8 h-8 text-white animate-spin mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">NutriTrack</h1>
            <p className="text-emerald-200/80 text-sm">
              {isTelegram
                ? `Привет, ${tgUser?.first_name || "друг"}! Настраиваем профиль...`
                : "Загрузка..."}
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="anim-scale-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 shadow-2xl">
              <span className="text-4xl">✅</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Добро пожаловать!</h1>
            <p className="text-emerald-200/80 text-sm">Перенаправляем в приложение...</p>
          </div>
        )}

        {status === "error" && (
          <div className="anim-scale-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 shadow-2xl">
              <span className="text-4xl">😕</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Ошибка</h1>
            <p className="text-emerald-200/80 text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-white/20 rounded-xl text-white text-sm font-semibold"
            >
              Попробовать снова
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

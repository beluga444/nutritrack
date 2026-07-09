"use client";

import { useState } from "react";
import { Copy, CheckCircle, Bot, Globe, Rocket, ArrowRight, ExternalLink, Loader2 } from "lucide-react";

export default function TgSetupPage() {
  const [botToken, setBotToken] = useState("");
  const [step, setStep] = useState(1);
  const [copied, setCopied] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const currentHost = typeof window !== "undefined" ? window.location.host : "";
  const webAppUrl = `https://${currentHost}/tg`;

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const setupBotCommands = async () => {
    if (!botToken.trim()) return;
    setIsCreating(true);

    try {
      // Set bot description
      await fetch(
        `https://api.telegram.org/bot${botToken}/setMyDescription`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            description: "🍎 NutriTrack — Трекер правильного питания. Отслеживайте калории, белки, жиры и углеводы каждый день!",
          }),
        }
      );

      // Set bot short description
      await fetch(
        `https://api.telegram.org/bot${botToken}/setMyShortDescription`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            short_description: "🍎 Трекер правильного питания",
          }),
        }
      );

      // Set bot commands
      await fetch(
        `https://api.telegram.org/bot${botToken}/setMyCommands`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            commands: [
              { command: "start", description: "Открыть трекер питания" },
              { command: "menu", description: "Главное меню" },
            ],
          }),
        }
      );

      // Set menu button to open web app
      await fetch(
        `https://api.telegram.org/bot${botToken}/setChatMenuButton`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            menu_button: {
              type: "web_app",
              text: "🍎 NutriTrack",
              web_app: { url: webAppUrl },
            },
          }),
        }
      );

      setIsSuccess(true);
      setStep(3);
    } catch (err) {
      console.error(err);
      alert("Ошибка настройки бота. Проверьте токен.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 anim-fade-up">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-sky-500/20">
            <Bot className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Telegram Mini App
          </h1>
          <p className="text-slate-400 mt-2 text-sm">
            Настройка NutriTrack как приложения в Telegram
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-6">
          {/* Step 1: Create Bot */}
          <div className={`glass-card rounded-2xl p-6 anim-fade-up stagger-1 ${step < 1 ? "opacity-50" : ""}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white ${step > 1 ? "bg-emerald-500" : "bg-sky-500"}`}>
                {step > 1 ? "✓" : "1"}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Создайте бота в Telegram</h3>
                <p className="text-xs text-slate-400">Получите токен у @BotFather</p>
              </div>
            </div>

            <div className="space-y-3">
              <ol className="text-sm text-slate-600 space-y-2">
                <li className="flex gap-2">
                  <span className="font-bold text-sky-500">1.</span>
                  Откройте <a href="https://t.me/BotFather" target="_blank" className="text-sky-500 font-semibold hover:underline inline-flex items-center gap-1">@BotFather <ExternalLink className="w-3 h-3" /></a> в Telegram
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-sky-500">2.</span>
                  Отправьте команду <code className="px-2 py-0.5 bg-slate-100 rounded text-xs font-mono">/newbot</code>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-sky-500">3.</span>
                  Придумайте имя: <code className="px-2 py-0.5 bg-slate-100 rounded text-xs font-mono">NutriTrack</code>
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-sky-500">4.</span>
                  Придумайте username: <code className="px-2 py-0.5 bg-slate-100 rounded text-xs font-mono">NutriTrackBot</code> (должен заканчиваться на <i>bot</i>)
                </li>
                <li className="flex gap-2">
                  <span className="font-bold text-sky-500">5.</span>
                  Скопируйте <strong>токен</strong> (формат: <code className="px-2 py-0.5 bg-slate-100 rounded text-xs font-mono">123456789:ABCdefGHIjklMNOpqrsTUVwxyz</code>)
                </li>
              </ol>

              {step === 1 && (
                <button
                  onClick={() => setStep(2)}
                  className="press-scale w-full py-3 rounded-2xl text-sm font-bold bg-sky-500 text-white hover:bg-sky-600 transition-colors flex items-center justify-center gap-2"
                >
                  Я создал бота <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Step 2: Configure */}
          <div className={`glass-card rounded-2xl p-6 anim-fade-up stagger-2 ${step < 2 ? "opacity-50 pointer-events-none" : ""}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white ${step > 2 ? "bg-emerald-500" : "bg-violet-500"}`}>
                {step > 2 ? "✓" : "2"}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Настройте Web App</h3>
                <p className="text-xs text-slate-400">Вставьте токен бота для автонастройки</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Web App URL */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1 block">URL вашего приложения:</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-4 py-3 bg-emerald-50 rounded-2xl text-sm font-mono text-emerald-700 select-all">
                    {webAppUrl}
                  </div>
                  <button
                    onClick={() => copyText(webAppUrl, "url")}
                    className={`press-scale p-3 rounded-xl transition-all ${copied === "url" ? "bg-emerald-500 text-white" : "bg-emerald-100 text-emerald-600"}`}
                  >
                    {copied === "url" ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Bot Token */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1 block">Токен бота:</label>
                <input
                  type="text"
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                  className="w-full px-4 py-3 bg-white/60 rounded-2xl text-sm font-mono outline-none focus:ring-2 focus:ring-violet-500/30 border border-white/40 transition-all"
                />
              </div>

              {/* Send to BotFather */}
              <div className="bg-amber-50 p-4 rounded-2xl">
                <p className="text-xs text-amber-700 font-semibold mb-2">
                  📋 Также отправьте @BotFather эту команду:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 bg-white rounded-xl text-xs font-mono text-slate-700 select-all break-all">
                    /setmenubutton
                  </code>
                  <button
                    onClick={() => copyText("/setmenubutton", "cmd1")}
                    className={`press-scale p-2 rounded-xl transition-all ${copied === "cmd1" ? "bg-emerald-500 text-white" : "bg-white text-slate-500"}`}
                  >
                    {copied === "cmd1" ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-amber-600 mt-2">
                  Затем выберите вашего бота и отправьте URL: <strong>{webAppUrl}</strong>
                </p>
              </div>

              <button
                onClick={setupBotCommands}
                disabled={isCreating || !botToken.trim()}
                className="press-scale w-full py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 transition-shadow disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Rocket className="w-4 h-4" />
                    Настроить бота автоматически
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Step 3: Done! */}
          <div className={`glass-card rounded-2xl p-6 anim-fade-up stagger-3 ${step < 3 ? "opacity-50 pointer-events-none" : ""}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-white">
                ✓
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Готово! 🎉</h3>
                <p className="text-xs text-slate-400">Бот настроен и работает</p>
              </div>
            </div>

            {isSuccess && (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-sm text-emerald-700 font-medium">
                    ✅ Бот настроен! Теперь пользователи могут:
                  </p>
                  <ul className="text-xs text-emerald-600 mt-2 space-y-1">
                    <li>• Открыть бота и нажать кнопку <strong>Menu → 🍎 NutriTrack</strong></li>
                    <li>• Отправить команду <code className="bg-emerald-100 px-1 rounded">/start</code></li>
                    <li>• Приложение откроется прямо в Telegram!</li>
                  </ul>
                </div>

                <div className="bg-sky-50 p-4 rounded-2xl">
                  <p className="text-xs text-sky-700 font-semibold mb-2">
                    🔗 Не забудьте настроить Web App URL для команды /start:
                  </p>
                  <p className="text-xs text-sky-600">
                    Отправьте @BotFather: <code className="bg-white px-1.5 py-0.5 rounded">/setnewcommands</code> → выберите бота → отправьте:
                  </p>
                  <code className="block mt-2 px-3 py-2 bg-white rounded-xl text-xs font-mono text-slate-700 select-all">
                    start - 🍎 Открыть NutriTrack
                  </code>
                </div>

                <a
                  href="/"
                  className="press-scale w-full py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  Открыть NutriTrack <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Info card */}
        <div className="glass-card rounded-2xl p-5 mt-8 anim-fade-up stagger-4">
          <h3 className="font-bold text-slate-700 mb-3">💡 Как это работает</h3>
          <div className="space-y-2 text-xs text-slate-500">
            <p><strong className="text-slate-700">Telegram Mini App</strong> — это веб-приложение, которое открывается прямо внутри Telegram, как нативное.</p>
            <p><strong className="text-slate-700">Авторизация</strong> — автоматическая через Telegram. Пользователю не нужно вводить код или пароль.</p>
            <p><strong className="text-slate-700">Данные</strong> — привязаны к Telegram ID. Один и тот же пользователь с любого устройства увидит свои данные.</p>
            <p><strong className="text-slate-700">Haptic feedback</strong> — вибрация при нажатии кнопок, как в нативных приложениях.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

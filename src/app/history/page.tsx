"use client";

import { useState, useEffect } from "react";
import { Calendar, TrendingUp, TrendingDown, Minus, BarChart3, Zap } from "lucide-react";
import Navigation from "@/components/Navigation";
import PWAProvider from "@/components/PWAProvider";

interface DailyStat {
  entryDate: string;
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarbs: number;
  count: number;
}

interface Profile {
  id: number;
  dailyCaloriesGoal: number;
  dailyProteinGoal: number;
  dailyFatGoal: number;
  dailyCarbsGoal: number;
}

export default function HistoryPage() {
  const [stats, setStats] = useState<DailyStat[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const endDate = new Date().toISOString().split("T")[0];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        const startStr = startDate.toISOString().split("T")[0];

        const [statsRes, profileRes] = await Promise.all([
          fetch(`/api/stats?startDate=${startStr}&endDate=${endDate}`),
          fetch("/api/profile"),
        ]);
        setStats(await statsRes.json());
        setProfile(await profileRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const maxCalories = Math.max(
    profile?.dailyCaloriesGoal || 2000,
    ...stats.map((s) => s.totalCalories)
  );

  const avgCalories =
    stats.length > 0
      ? Math.round(stats.reduce((s, d) => s + d.totalCalories, 0) / stats.length)
      : 0;
  const avgProtein =
    stats.length > 0
      ? Math.round(stats.reduce((s, d) => s + d.totalProtein, 0) / stats.length)
      : 0;
  const avgFat =
    stats.length > 0
      ? Math.round(stats.reduce((s, d) => s + d.totalFat, 0) / stats.length)
      : 0;
  const avgCarbs =
    stats.length > 0
      ? Math.round(stats.reduce((s, d) => s + d.totalCarbs, 0) / stats.length)
      : 0;

  const goalCal = profile?.dailyCaloriesGoal || 2000;

  // Days on target
  const daysOnTarget = stats.filter(
    (s) => s.totalCalories <= goalCal && s.totalCalories >= goalCal * 0.8
  ).length;

  // Streak
  let streak = 0;
  const sortedStats = [...stats].sort(
    (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()
  );
  for (const s of sortedStats) {
    if (s.totalCalories <= goalCal && s.totalCalories >= goalCal * 0.7) {
      streak++;
    } else {
      break;
    }
  }

  return (
    <PWAProvider>
    <div className="min-h-screen bg-mesh pb-28 md:pb-8">
      <Navigation />

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className={`anim-fade-up ${mounted ? "" : "opacity-0"}`}>
          <h1 className="text-2xl font-black text-slate-900 mb-1">История</h1>
          <p className="text-sm text-slate-400 mb-6">Аналитика за последние 30 дней</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-28 rounded-2xl" />
              ))}
            </div>
            <div className="skeleton h-64 rounded-2xl" />
          </div>
        ) : stats.length === 0 ? (
          <div className="text-center py-20 anim-fade-up">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center mb-5 anim-float shadow-lg shadow-emerald-500/10">
              <Calendar className="w-12 h-12 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700">Пока нет данных</h3>
            <p className="text-sm text-slate-400 mt-2">
              Начните добавлять приёмы пищи, чтобы увидеть историю
            </p>
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className={`glass-card rounded-2xl p-4 anim-fade-up stagger-1 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <BarChart3 className="w-4 h-4 text-white" />
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-medium">Среднее калории</p>
                <p className="text-2xl font-black text-emerald-600">{avgCalories}</p>
                <div className="flex items-center gap-1 mt-1">
                  {avgCalories > goalCal ? (
                    <TrendingUp className="w-3 h-3 text-rose-500" />
                  ) : avgCalories < goalCal * 0.8 ? (
                    <TrendingDown className="w-3 h-3 text-amber-500" />
                  ) : (
                    <Minus className="w-3 h-3 text-emerald-500" />
                  )}
                  <span className="text-[10px] text-slate-400 font-medium">из {goalCal}</span>
                </div>
              </div>
              <div className={`glass-card rounded-2xl p-4 anim-fade-up stagger-2 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
                    <span className="text-xs text-white font-bold">Б</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-medium">Среднее белки</p>
                <p className="text-2xl font-black text-sky-600">{avgProtein}<span className="text-sm font-semibold text-sky-300">г</span></p>
              </div>
              <div className={`glass-card rounded-2xl p-4 anim-fade-up stagger-3 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
                    <span className="text-xs text-white font-bold">Ж</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-medium">Среднее жиры</p>
                <p className="text-2xl font-black text-amber-600">{avgFat}<span className="text-sm font-semibold text-amber-300">г</span></p>
              </div>
              <div className={`glass-card rounded-2xl p-4 anim-fade-up stagger-4 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/20">
                    <span className="text-xs text-white font-bold">У</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 font-medium">Среднее углеводы</p>
                <p className="text-2xl font-black text-rose-600">{avgCarbs}<span className="text-sm font-semibold text-rose-300">г</span></p>
              </div>
            </div>

            {/* Streak & on target */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className={`glass-card rounded-2xl p-5 anim-fade-up stagger-5 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-black text-slate-800">{streak}</p>
                    <p className="text-xs text-slate-400 font-medium">дней подряд в норме</p>
                  </div>
                </div>
              </div>
              <div className={`glass-card rounded-2xl p-5 anim-fade-up stagger-6 ${mounted ? "" : "opacity-0"}`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <span className="text-xl">🎯</span>
                  </div>
                  <div>
                    <p className="text-3xl font-black text-slate-800">{daysOnTarget}</p>
                    <p className="text-xs text-slate-400 font-medium">дней в цели из {stats.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bar chart */}
            <div className={`glass-card rounded-2xl p-6 mb-6 anim-fade-up stagger-7 ${mounted ? "" : "opacity-0"}`}>
              <h3 className="text-sm font-bold text-slate-700 mb-5">📊 Калории за последние дни</h3>
              <div className="flex items-end gap-1.5 h-44">
                {stats.slice(0, 14).reverse().map((day, i) => {
                  const pct = maxCalories > 0 ? (day.totalCalories / maxCalories) * 100 : 0;
                  const isOverGoal = day.totalCalories > goalCal;
                  const isToday =
                    day.entryDate === new Date().toISOString().split("T")[0];
                  return (
                    <div
                      key={day.entryDate}
                      className="flex-1 flex flex-col items-center gap-1.5 min-w-0"
                    >
                      <div className="w-full relative" style={{ height: "140px" }}>
                        {/* Goal line */}
                        <div
                          className="absolute left-0 right-0 border-t-2 border-dashed border-emerald-300/50"
                          style={{
                            bottom: `${(goalCal / maxCalories) * 100}%`,
                          }}
                        />
                        <div
                          className={`absolute bottom-0 left-0.5 right-0.5 rounded-xl transition-all duration-700 anim-bar-grow ${
                            isOverGoal
                              ? "bg-gradient-to-t from-rose-400 to-rose-300"
                              : isToday
                              ? "bg-gradient-to-t from-emerald-500 to-emerald-300 shadow-lg shadow-emerald-500/20"
                              : "bg-gradient-to-t from-emerald-400 to-emerald-200"
                          }`}
                          style={{
                            height: `${pct}%`,
                            animationDelay: `${i * 0.05}s`,
                          }}
                        />
                        {isToday && (
                          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-emerald-600 whitespace-nowrap">
                            Сегодня
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] text-slate-400 font-semibold truncate w-full text-center">
                        {new Date(day.entryDate + "T00:00:00").getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-5 mt-4 text-xs text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-gradient-to-t from-emerald-400 to-emerald-200" />
                  <span>В норме</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded bg-gradient-to-t from-rose-400 to-rose-300" />
                  <span>Превышение</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-5 border-t-2 border-dashed border-emerald-300/50" />
                  <span>Цель</span>
                </div>
              </div>
            </div>

            {/* Day list */}
            <div className="space-y-2">
              {stats.map((day, i) => {
                const isOverGoal = day.totalCalories > goalCal;
                const pct = goalCal > 0 ? Math.min((day.totalCalories / goalCal) * 100, 100) : 0;
                return (
                  <div
                    key={day.entryDate}
                    className={`glass-card rounded-2xl p-4 hover-lift anim-fade-up ${mounted ? "" : "opacity-0"} stagger-${Math.min(i + 1, 8)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black text-white shadow-lg ${
                            isOverGoal
                              ? "bg-gradient-to-br from-rose-400 to-rose-500 shadow-rose-500/20"
                              : "bg-gradient-to-br from-emerald-400 to-emerald-500 shadow-emerald-500/20"
                          }`}
                        >
                          {new Date(day.entryDate + "T00:00:00").getDate()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {new Date(day.entryDate + "T00:00:00").toLocaleDateString("ru-RU", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                            })}
                          </p>
                          <p className="text-[10px] text-slate-300 font-medium mt-0.5">
                            {day.count} приёмов ·{" "}
                            <span className="text-sky-400">Б {Math.round(day.totalProtein)}</span>{" "}
                            <span className="text-amber-400">Ж {Math.round(day.totalFat)}</span>{" "}
                            <span className="text-rose-400">У {Math.round(day.totalCarbs)}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-xl font-black ${
                            isOverGoal ? "text-rose-500" : "text-emerald-600"
                          }`}
                        >
                          {Math.round(day.totalCalories)}
                        </p>
                        <div className="w-16 h-1 rounded-full bg-gray-100 mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isOverGoal
                                ? "bg-gradient-to-r from-rose-400 to-rose-500"
                                : "bg-gradient-to-r from-emerald-400 to-emerald-500"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
       </main>
     </div>
    </PWAProvider>
   );
}

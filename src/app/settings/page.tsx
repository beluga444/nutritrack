"use client";

import { useState, useEffect } from "react";
import {
  Save, Loader2, CheckCircle, Target, Zap, Scale, Dumbbell, Leaf,
  LogOut, Copy, Shield, Ruler, Weight, User, Baby, Activity, Sparkles,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import PWAProvider from "@/components/PWAProvider";
import { ACTIVITY_LEVELS } from "@/lib/calculations";

interface Profile {
  id: number;
  name: string;
  gender?: string;
  age?: number;
  height?: number;
  weight?: number;
  bodyFat?: number;
  activityCoefficient?: number;
  isPregnant?: boolean;
  isNursing?: boolean;
  pregnancyTrimester?: number;
  dailyCaloriesGoal: number;
  dailyProteinGoal: number;
  dailyFatGoal: number;
  dailyCarbsGoal: number;
  dailyFiberGoal: number;
  dailyWaterGoal: number;
  dailySaltGoal: number;
  dailyStepsGoal: number;
  code?: string;
  calculated?: { bmr: number; tdee: number; calories: number; protein: number; fat: number; carbs: number; fiber: number; salt: number; water: number } | null;
}

const BODY_FAT_MEN = [
  { pct: "3-5%", label: "Соревновательная форма", desc: "Вены везде, мышцы максимально рельефны" },
  { pct: "6-9%", label: "Очень сухой", desc: "Пресс чётко виден, вены на руках" },
  { pct: "10-14%", label: "Спортивный", desc: "Пресс виден, мышцы рельефны" },
  { pct: "15-19%", label: "Средний", desc: "Слабый рельеф пресса, мышцы видны" },
  { pct: "20-25%", label: "Выше среднего", desc: "Мышцы видны, но под слоем жира" },
  { pct: "26%+", label: "Избыточный", desc: "Мышцы скрыты под жиром" },
];
const BODY_FAT_WOMEN = [
  { pct: "10-13%", label: "Соревновательная форма", desc: "Максимальный рельеф, вены" },
  { pct: "14-17%", label: "Очень сухой", desc: "Пресс виден, мышцы рельефны" },
  { pct: "18-22%", label: "Спортивный", desc: "Лёгкий рельеф пресса, подтянутость" },
  { pct: "23-27%", label: "Средний", desc: "Формы мягкие, мышц не видно" },
  { pct: "28-33%", label: "Выше среднего", desc: "Заметный слой жира" },
  { pct: "34%+", label: "Избыточный", desc: "Мышцы скрыты под жиром" },
];

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userCode, setUserCode] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [activityCoef, setActivityCoef] = useState("1.55");
  const [isPregnant, setIsPregnant] = useState(false);
  const [isNursing, setIsNursing] = useState(false);
  const [trimester, setTrimester] = useState("1");
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activityText, setActivityText] = useState("");
  const [guessingActivity, setGuessingActivity] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        setProfile(data);
        setUserCode(data.code || "");
        setName(data.name || "");
        setGender(data.gender || "male");
        setAge(data.age?.toString() || "");
        setHeight(data.height?.toString() || "");
        setWeight(data.weight?.toString() || "");
        setBodyFat(data.bodyFat?.toString() || "");
        setActivityCoef(data.activityCoefficient?.toString() || "1.55");
        setIsPregnant(data.isPregnant || false);
        setIsNursing(data.isNursing || false);
        setTrimester(data.pregnancyTrimester?.toString() || "1");
      } catch (err) { console.error(err); }
      finally { setIsLoading(false); }
    };
    fetchProfile();
  }, []);

  const handleGuessActivity = async () => {
    if (!activityText.trim()) return;
    setGuessingActivity(true);
    try {
      const res = await fetch("/api/activity-guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: activityText }),
      });
      const data = await res.json();
      setActivityCoef(data.coefficient.toString());
    } catch { }
    setGuessingActivity(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setIsSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || "Пользователь",
          gender,
          age: age ? Number(age) : null,
          height: height ? Number(height) : null,
          weight: weight ? Number(weight) : null,
          bodyFat: bodyFat ? Number(bodyFat) : null,
          activityCoefficient: Number(activityCoef),
          isPregnant,
          isNursing,
          pregnancyTrimester: isPregnant ? Number(trimester) : null,
          goal,
        }),
      });
      const data = await res.json();
      setProfile(data);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) { console.error(err); }
    finally { setIsSaving(false); }
  };

  const handleCopyCode = async () => {
    await navigator.clipboard?.writeText(userCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/welcome";
  };

  if (isLoading) {
    return (<PWAProvider><div className="min-h-screen bg-mesh pb-28 md:pb-8"><Navigation /><div className="max-w-2xl mx-auto px-4 py-6 space-y-4">{[1,2,3].map(i=><div key={i} className="skeleton h-40 rounded-2xl" />)}</div></div></PWAProvider>);
  }

  const calc = profile?.calculated;

  return (
    <PWAProvider>
      <div className="min-h-screen bg-mesh pb-28 md:pb-8">
        <Navigation />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <div className="anim-fade-up">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Target className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-black text-slate-900">Профиль</h1>
            </div>
            <p className="text-sm text-slate-400 mb-6 ml-13">Параметры тела и цели питания</p>
          </div>

          {/* User Code Card */}
          <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up stagger-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-700">🔑 Ваш код</h2>
                <p className="text-[10px] text-slate-400">Для входа с других устройств</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl">
              <p className="text-xl font-black text-emerald-700 tracking-widest flex-1 text-center">{userCode}</p>
              <button onClick={handleCopyCode} className={`press-scale p-2 rounded-xl transition-all ${copied ? "bg-emerald-500 text-white" : "bg-emerald-100 text-emerald-600"}`}>
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body Metrics */}
          <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up stagger-2">
            <h2 className="text-sm font-bold text-slate-700 mb-4">📏 Параметры тела</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-600">Имя</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full mt-1 px-4 py-3 bg-white/60 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 border border-white/40 transition-all" />
              </div>

              {/* Gender */}
              <div>
                <label className="text-sm font-semibold text-slate-600">Пол</label>
                <div className="flex gap-2 mt-1">
                  {[
                    { value: "male", label: "👨 Мужской" },
                    { value: "female", label: "👩 Женский" },
                  ].map(g => (
                    <button key={g.value} onClick={() => setGender(g.value)} className={`press-scale flex-1 py-3 rounded-2xl text-sm font-semibold transition-all ${gender === g.value ? "bg-emerald-500 text-white shadow-lg" : "bg-gray-100 text-slate-500"}`}>
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-semibold text-slate-600">Возраст</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25" className="w-full mt-1 px-4 py-3 bg-white/60 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 border border-white/40" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600">Рост (см)</label>
                  <input type="number" value={height} onChange={e => setHeight(e.target.value)} placeholder="175" className="w-full mt-1 px-4 py-3 bg-white/60 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 border border-white/40" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600">Вес (кг)</label>
                  <input type="number" value={weight} onChange={e => setWeight(e.target.value)} placeholder="70" className="w-full mt-1 px-4 py-3 bg-white/60 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 border border-white/40" />
                </div>
              </div>

              {/* Body Fat */}
              <div>
                <label className="text-sm font-semibold text-slate-600">Процент жира ({bodyFat || "—"}%)</label>
                <input type="range" min="3" max="50" step="1" value={bodyFat || 20} onChange={e => setBodyFat(e.target.value)} className="w-full mt-1 accent-emerald-500" />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {(gender === "male" ? BODY_FAT_MEN : BODY_FAT_WOMEN).map(bf => (
                    <button key={bf.pct} onClick={() => setBodyFat(bf.pct.split("-")[0].replace("%",""))} className={`p-2 rounded-xl text-left text-xs transition-all ${Number(bodyFat) >= Number(bf.pct.split("-")[0].replace("%","")) && (!bf.pct.includes("+") ? Number(bodyFat) <= Number(bf.pct.split("-")[1]?.replace("%","") || "100") : true) ? "bg-emerald-100 border-emerald-300 border" : "bg-gray-50 border border-transparent"}`}>
                      <span className="font-bold">{bf.pct}</span> <span className="text-slate-500">{bf.label}</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">{bf.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Activity Coefficient */}
          <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up stagger-3">
            <h2 className="text-sm font-bold text-slate-700 mb-4">🏃 Коэффициент активности</h2>

            <div className="space-y-2 mb-4">
              {ACTIVITY_LEVELS.map(level => (
                <button key={level.value} onClick={() => setActivityCoef(level.value.toString())} className={`w-full p-3 rounded-xl text-left transition-all ${Number(activityCoef) === level.value ? "bg-emerald-100 border-emerald-300 border" : "bg-gray-50 border border-transparent hover:bg-gray-100"}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-700">{level.value} — {level.label}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">{level.description}</p>
                </button>
              ))}
            </div>

            {/* AI guesser */}
            <div className="p-4 bg-violet-50 rounded-2xl">
              <p className="text-xs font-semibold text-violet-700 mb-2">🤖 Опишите свою активность — мы подберём коэффициент:</p>
              <div className="flex gap-2">
                <input type="text" value={activityText} onChange={e => setActivityText(e.target.value)} placeholder="Например: хожу в зал 3 раза в неделю, работаю в офисе" className="flex-1 px-3 py-2 bg-white rounded-xl text-sm outline-none focus:ring-2 focus:ring-violet-500/30" />
                <button onClick={handleGuessActivity} disabled={guessingActivity} className="press-scale px-4 py-2 bg-violet-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center gap-1">
                  {guessingActivity ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Goal selector */}
          <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up stagger-4">
            <h2 className="text-sm font-bold text-slate-700 mb-4">🎯 Цель</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "lose" as const, label: "Похудение", emoji: "📉", desc: "-500 ккал" },
                { value: "maintain" as const, label: "Поддержание", emoji: "⚖️", desc: "ТДЕЕ" },
                { value: "gain" as const, label: "Набор", emoji: "📈", desc: "+300 ккал" },
              ].map(g => (
                <button key={g.value} onClick={() => setGoal(g.value)} className={`p-3 rounded-2xl text-center transition-all ${goal === g.value ? "bg-emerald-500 text-white shadow-lg" : "bg-gray-100 text-slate-600"}`}>
                  <span className="text-xl">{g.emoji}</span>
                  <p className="text-xs font-bold mt-1">{g.label}</p>
                  <p className="text-[10px] opacity-70">{g.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Special conditions */}
          {gender === "female" && (
            <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up stagger-5">
              <h2 className="text-sm font-bold text-slate-700 mb-4">🤰 Особые условия</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 bg-white/50 rounded-xl cursor-pointer">
                  <input type="checkbox" checked={isPregnant} onChange={e => setIsPregnant(e.target.checked)} className="w-4 h-4 accent-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Беременность</span>
                </label>
                {isPregnant && (
                  <div className="grid grid-cols-3 gap-2 pl-7">
                    {[1, 2, 3].map(t => (
                      <button key={t} onClick={() => setTrimester(t.toString())} className={`py-2 rounded-xl text-sm font-semibold ${trimester === t.toString() ? "bg-emerald-500 text-white" : "bg-gray-100 text-slate-500"}`}>
                        {t} трим.
                      </button>
                    ))}
                  </div>
                )}
                <label className="flex items-center gap-3 p-3 bg-white/50 rounded-xl cursor-pointer">
                  <input type="checkbox" checked={isNursing} onChange={e => setIsNursing(e.target.checked)} className="w-4 h-4 accent-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Грудное вскармливание</span>
                </label>
              </div>
            </div>
          )}

          {/* Calculated results */}
          {calc && (
            <div className="glass-card rounded-2xl p-5 mb-6 anim-fade-up">
              <h2 className="text-sm font-bold text-slate-700 mb-4">📊 Расчёт КБЖУ</h2>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 bg-emerald-50 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400">Базовый метаболизм</p>
                  <p className="text-xl font-black text-emerald-600">{calc.bmr}</p>
                  <p className="text-[10px] text-slate-400">ккал/день</p>
                </div>
                <div className="p-3 bg-sky-50 rounded-xl text-center">
                  <p className="text-[10px] text-slate-400">Общий расход</p>
                  <p className="text-xl font-black text-sky-600">{calc.tdee}</p>
                  <p className="text-[10px] text-slate-400">ккал/день</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Калории", value: calc.calories, unit: "ккал", color: "text-emerald-600", bg: "bg-emerald-50" },
                  { label: "Белки", value: calc.protein, unit: "г", color: "text-sky-600", bg: "bg-sky-50" },
                  { label: "Жиры", value: calc.fat, unit: "г", color: "text-amber-600", bg: "bg-amber-50" },
                  { label: "Углеводы", value: calc.carbs, unit: "г", color: "text-rose-600", bg: "bg-rose-50" },
                ].map(n => (
                  <div key={n.label} className={`text-center p-2.5 ${n.bg} rounded-xl`}>
                    <p className={`text-lg font-black ${n.color}`}>{n.value}</p>
                    <p className="text-[9px] text-slate-400">{n.unit}</p>
                    <p className="text-[10px] text-slate-500 font-semibold">{n.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="text-center p-2 bg-green-50 rounded-xl">
                  <p className="text-sm font-black text-green-600">{calc.fiber}г</p>
                  <p className="text-[10px] text-slate-400">Клетчатка</p>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-xl">
                  <p className="text-sm font-black text-blue-600">{calc.salt}г</p>
                  <p className="text-[10px] text-slate-400">Соль</p>
                </div>
                <div className="text-center p-2 bg-cyan-50 rounded-xl">
                  <p className="text-sm font-black text-cyan-600">{calc.water}мл</p>
                  <p className="text-[10px] text-slate-400">Вода</p>
                </div>
              </div>
            </div>
          )}

          {/* Save + Logout */}
          <div className="space-y-3">
            <button onClick={handleSave} disabled={isSaving} className={`press-scale w-full py-4 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${isSaved ? "bg-emerald-400 text-white shadow-xl" : "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-xl shadow-emerald-500/20"} disabled:opacity-50`}>
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : isSaved ? <><CheckCircle className="w-5 h-5 anim-bounce-in" />Сохранено!</> : <><Save className="w-5 h-5" />Сохранить профиль</>}
            </button>
            <button onClick={handleLogout} className="press-scale w-full py-3.5 rounded-2xl text-sm font-semibold bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center justify-center gap-2">
              <LogOut className="w-4 h-4" />Выйти из профиля
            </button>
          </div>
        </main>
      </div>
    </PWAProvider>
  );
}

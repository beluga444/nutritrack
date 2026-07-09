"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus, Trash2, ChevronLeft, ChevronRight, Apple, Loader2,
  Fish, Droplets, Wheat, Leaf, Droplet, Footprints,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import ProgressBar from "@/components/ProgressBar";
import AddEntryModal from "@/components/AddEntryModal";
import CalorieRing from "@/components/CalorieRing";
import PWAProvider from "@/components/PWAProvider";
import SplashScreen from "@/components/SplashScreen";
import { useTelegram } from "@/hooks/useTelegram";

interface Profile {
  id: number; name: string; gender?: string;
  dailyCaloriesGoal: number; dailyProteinGoal: number; dailyFatGoal: number; dailyCarbsGoal: number;
  dailyFiberGoal: number; dailyWaterGoal: number; dailySaltGoal: number; dailyStepsGoal: number;
}

interface FoodEntry {
  id: number; foodName: string; calories: number; protein: number; fat: number; carbs: number;
  fiber: number; salt: number; water: number; grams: number; mealType: string; entryDate: string; createdAt: string;
}

interface DailyData { waterMl: number; steps: number; weightKg: number | null }

const MEAL_LABELS: Record<string, { label: string; emoji: string; gradient: string }> = {
  breakfast: { label: "Завтрак", emoji: "🌅", gradient: "from-amber-400 to-orange-500" },
  lunch: { label: "Обед", emoji: "☀️", gradient: "from-emerald-400 to-teal-500" },
  dinner: { label: "Ужин", emoji: "🌙", gradient: "from-violet-400 to-indigo-500" },
  snack: { label: "Перекус", emoji: "🍎", gradient: "from-rose-400 to-pink-500" },
};
const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"];

function formatDateLocal(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function formatDisplayDate(ds: string) {
  const [y,m,d] = ds.split("-").map(Number);
  const date = new Date(y, m-1, d);
  const t = new Date(); const ts = formatDateLocal(t);
  const yd = new Date(t.getFullYear(), t.getMonth(), t.getDate()-1);
  if (ts===ds) return "Сегодня";
  if (formatDateLocal(yd)===ds) return "Вчера";
  return date.toLocaleDateString("ru-RU",{weekday:"short",day:"numeric",month:"short"});
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile|null>(null);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [currentDate, setCurrentDate] = useState(formatDateLocal(new Date()));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number|null>(null);
  const [mounted, setMounted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [dailyData, setDailyData] = useState<DailyData>({waterMl:0,steps:0,weightKg:null});
  const [waterAnimKey, setWaterAnimKey] = useState(0);
  const { isTelegram, tgUser, webApp } = useTelegram();

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [pRes, eRes, dRes] = await Promise.all([
        fetch("/api/profile"),
        fetch(`/api/food-entries?date=${currentDate}`),
        fetch(`/api/daily-tracking?date=${currentDate}`).catch(()=>null),
      ]);
      setProfile(await pRes.json());
      setEntries(await eRes.json());
      if (dRes?.ok) {
        const dd = await dRes.json();
        setDailyData({waterMl: dd.waterMl||0, steps: dd.steps||0, weightKg: dd.weightKg});
      }
    } catch(e){console.error(e)} finally{setIsLoading(false)}
  }, [currentDate]);

  useEffect(()=>{setMounted(true); fetch("/api/food-catalog?seed=true").catch(()=>{});},[]);
  useEffect(()=>{fetchData()},[fetchData]);
  useEffect(()=>{
    if(isTelegram && tgUser){fetch("/api/auth/telegram",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({telegramId:tgUser.id,firstName:tgUser.first_name,lastName:tgUser.last_name,username:tgUser.username})}).then(()=>fetchData())}
  },[isTelegram,tgUser]);

  const navigateDate = (delta: number) => {
    const [y,m,d] = currentDate.split("-").map(Number);
    const date = new Date(y, m-1, d);
    date.setDate(date.getDate()+delta);
    setCurrentDate(formatDateLocal(date));
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try { await fetch(`/api/food-entries?id=${id}`,{method:"DELETE"}); setEntries(p=>p.filter(e=>e.id!==id)); }
    finally { setDeletingId(null); }
  };

  const updateWater = async (delta: number) => {
    const newVal = Math.max(0, dailyData.waterMl + delta);
    setDailyData(p=>({...p, waterMl:newVal}));
    setWaterAnimKey(k=>k+1);
    try {
      await fetch("/api/daily-tracking",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({entryDate:currentDate,waterMl:newVal,steps:dailyData.steps}),
      });
    } catch{}
  };

  const updateSteps = async (val: number) => {
    setDailyData(p=>({...p,steps:val}));
    try {
      await fetch("/api/daily-tracking",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({entryDate:currentDate,waterMl:dailyData.waterMl,steps:val}),
      });
    } catch{}
  };

  const totals = entries.reduce((a,e)=>({
    calories:a.calories+e.calories, protein:a.protein+e.protein, fat:a.fat+e.fat, carbs:a.carbs+e.carbs,
    fiber:a.fiber+(e.fiber||0), salt:a.salt+(e.salt||0),
  }),{calories:0,protein:0,fat:0,carbs:0,fiber:0,salt:0});
  const grouped = MEAL_ORDER.map(type=>({type,...MEAL_LABELS[type],entries:entries.filter(e=>e.mealType===type)}));

  return (
    <PWAProvider>
      <div className={`min-h-screen bg-mesh ${isTelegram?"pb-20":"pb-28 md:pb-8"}`}>
        {showSplash && <SplashScreen />}

        <Navigation />

        <main className="max-w-5xl mx-auto px-4 py-6">
          {/* ===== HERO ===== */}
          <div className="relative rounded-3xl overflow-hidden mb-6 anim-fade-up">
            {/* Animated gradient bg */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 anim-gradient" />
            {/* Morphing blob */}
            <div className="absolute -top-20 -right-20 w-60 h-60 bg-emerald-300/20 anim-morph" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-300/15 anim-morph" style={{animationDelay:"2s"}} />
            {/* Decorative lines */}
            <div className="absolute top-8 right-12 w-20 h-px bg-white/10 rotate-45" />
            <div className="absolute bottom-12 left-16 w-16 h-px bg-white/10 -rotate-12" />
            {/* Particles */}
            <div className="particle particle-1 w-2 h-2 bg-white/20 rounded-full" style={{top:"20%",left:"10%"}} />
            <div className="particle particle-2 w-1.5 h-1.5 bg-white/15 rounded-full" style={{top:"60%",left:"80%"}} />
            <div className="particle particle-3 w-1 h-1 bg-white/20 rounded-full" style={{top:"30%",left:"90%"}} />
            <div className="particle particle-1 w-1.5 h-1.5 bg-white/10 rounded-full" style={{top:"75%",left:"25%",animationDelay:"1s"}} />
            <div className="particle particle-2 w-2 h-2 bg-white/10 rounded-full" style={{top:"15%",left:"60%",animationDelay:"3s"}} />

            <div className="relative px-6 pt-6 pb-8">
              {/* Date nav */}
              <div className="flex items-center justify-between mb-6">
                <button onClick={()=>navigateDate(-1)} className="press-pop p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 active:scale-90">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="text-center">
                  <h1 className="text-xl font-bold text-white">{formatDisplayDate(currentDate)}</h1>
                  <p className="text-[11px] text-emerald-200/50 mt-0.5">{currentDate}</p>
                </div>
                <button onClick={()=>navigateDate(1)} className="press-pop p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 active:scale-90">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Ring */}
              <div className="flex flex-col items-center">
                <CalorieRing current={totals.calories} goal={profile?.dailyCaloriesGoal||2000} size={190} strokeWidth={13} />
              </div>
            </div>
          </div>

          {/* ===== MACRO CARDS ===== */}
          <div className="grid grid-cols-3 gap-2.5 mb-5">
            <div className="anim-fade-up stagger-1">
              <ProgressBar current={totals.protein} goal={profile?.dailyProteinGoal||150} label="Белки" color="sky" icon={<Fish className="w-3.5 h-3.5" />} />
            </div>
            <div className="anim-fade-up stagger-2">
              <ProgressBar current={totals.fat} goal={profile?.dailyFatGoal||65} label="Жиры" color="amber" icon={<Droplets className="w-3.5 h-3.5" />} />
            </div>
            <div className="anim-fade-up stagger-3">
              <ProgressBar current={totals.carbs} goal={profile?.dailyCarbsGoal||250} label="Углеводы" color="rose" icon={<Wheat className="w-3.5 h-3.5" />} />
            </div>
          </div>

          {/* ===== EXTENDED NUTRIENTS ===== */}
          <div className="grid grid-cols-3 gap-2.5 mb-5">
            <div className="anim-fade-up stagger-4 glass-card rounded-2xl p-3 text-center hover-scale">
              <div className="w-7 h-7 mx-auto rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mb-1.5 shadow-lg shadow-green-500/20">
                <Leaf className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-base font-black text-green-600 tabular">{Math.round(totals.fiber)}</p>
              <p className="text-[9px] text-slate-400">из {profile?.dailyFiberGoal||30}г</p>
              <p className="text-[9px] text-slate-500 font-semibold">Клетчатка</p>
            </div>
            <div className="anim-fade-up stagger-5 glass-card rounded-2xl p-3 text-center hover-scale">
              <div className="w-7 h-7 mx-auto rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center mb-1.5 shadow-lg shadow-cyan-500/20">
                <Droplet className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-base font-black text-cyan-600 tabular">{dailyData.waterMl}</p>
              <p className="text-[9px] text-slate-400">из {profile?.dailyWaterGoal||2500}мл</p>
              <p className="text-[9px] text-slate-500 font-semibold">Вода</p>
            </div>
            <div className="anim-fade-up stagger-6 glass-card rounded-2xl p-3 text-center hover-scale">
              <div className="w-7 h-7 mx-auto rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center mb-1.5 shadow-lg shadow-violet-500/20">
                <Footprints className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-base font-black text-violet-600 tabular">{dailyData.steps}</p>
              <p className="text-[9px] text-slate-400">из {profile?.dailyStepsGoal||10000}</p>
              <p className="text-[9px] text-slate-500 font-semibold">Шаги</p>
            </div>
          </div>

          {/* ===== WATER TRACKER ===== */}
          <div className="glass-card rounded-2xl p-4 mb-5 anim-fade-up stagger-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                  <Droplet className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">💧 Вода</p>
                  <p className="text-[10px] text-slate-400">{dailyData.waterMl} / {profile?.dailyWaterGoal||2500} мл</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={()=>updateWater(-250)} className="press-pop px-3 py-1.5 rounded-xl bg-cyan-50 text-cyan-600 text-xs font-bold hover:bg-cyan-100 transition">−250</button>
                <button onClick={()=>updateWater(250)} className="press-pop px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition">+250</button>
              </div>
            </div>
            <div className="mt-2 h-2 rounded-full bg-cyan-100/60 overflow-hidden">
              <div key={waterAnimKey} className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-700 ease-out" style={{width:`${Math.min((dailyData.waterMl/(profile?.dailyWaterGoal||2500))*100,100)}%`}} />
            </div>
          </div>

          {/* ===== MEAL SECTIONS ===== */}
          <div className="space-y-4">
            {grouped.map((group,gi)=>(
              <div key={group.type} className={`glass-card rounded-3xl overflow-hidden meal-card anim-fade-up ${mounted?"":"opacity-0"} stagger-${gi+5}`}>
                <div className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${group.gradient} flex items-center justify-center shadow-lg`}>
                      <span className="text-sm">{group.emoji}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">{group.label}</h3>
                      {group.entries.length>0&&<p className="text-[10px] text-slate-400">{group.entries.length} поз.</p>}
                    </div>
                  </div>
                  {group.entries.length>0&&(
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-50">
                      <span className="text-sm font-bold text-emerald-600">{Math.round(group.entries.reduce((s,e)=>s+e.calories,0))}</span>
                      <span className="text-[10px] text-emerald-400 ml-0.5">ккал</span>
                    </div>
                  )}
                </div>
                {group.entries.length===0?(
                  <div className="px-5 pb-4"><div className="py-5 rounded-2xl bg-slate-50/50 border border-dashed border-slate-200/60 text-center"><p className="text-xs text-slate-300">Пусто — добавьте еду ☝️</p></div></div>
                ):(
                  <div className="px-3 pb-3 space-y-0.5">
                    {group.entries.map(entry=>(
                      <div key={entry.id} className="flex items-center justify-between px-3 py-2.5 rounded-2xl hover:bg-white/60 transition-all duration-200 group">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700 truncate">{entry.foodName}</p>
                          <p className="text-[10px] text-slate-300 mt-0.5 font-medium">
                            {entry.grams}г · <span className="text-sky-400">Б{Math.round(entry.protein*10)/10}</span> · <span className="text-amber-400">Ж{Math.round(entry.fat*10)/10}</span> · <span className="text-rose-400">У{Math.round(entry.carbs*10)/10}</span>
                            {(entry.fiber>0||entry.salt>0)&&<span className="text-green-400"> · Кл{Math.round(entry.fiber*10)/10}</span>}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-500 tabular">{Math.round(entry.calories)}</span>
                          <button onClick={()=>handleDelete(entry.id)} disabled={deletingId===entry.id} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all duration-200 disabled:opacity-50">
                            {deletingId===entry.id?<Loader2 className="w-3.5 h-3.5 animate-spin"/>:<Trash2 className="w-3.5 h-3.5"/>}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ===== FAB ===== */}
          <button
            onClick={()=>{setIsModalOpen(true);webApp?.HapticFeedback.impactOccurred("light")}}
            className={`add-btn fixed ${isTelegram?"bottom-20":"bottom-28 md:bottom-8"} right-6 z-30 w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white rounded-2xl shadow-2xl shadow-emerald-500/30 flex items-center justify-center`}
          >
            <Plus className="w-7 h-7" />
          </button>

          {/* Empty state */}
          {!isLoading&&entries.length===0&&(
            <div className="text-center py-16 anim-fade-up">
              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center mb-5 anim-float shadow-xl shadow-emerald-500/10">
                <Apple className="w-12 h-12 text-emerald-400" />
              </div>
              <h3 className="text-xl font-black text-slate-700">Начните день! 🚀</h3>
              <p className="text-sm text-slate-400 mt-2 max-w-xs mx-auto">Нажмите + чтобы добавить первый приём пищи</p>
            </div>
          )}
        </main>

        <AddEntryModal isOpen={isModalOpen} onClose={()=>setIsModalOpen(false)} date={currentDate} profile={profile} onAdded={fetchData} />
      </div>
    </PWAProvider>
  );
}

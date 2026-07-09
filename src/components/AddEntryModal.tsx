"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Search, Plus, Loader2, Sparkles } from "lucide-react";
import { useTelegram } from "@/hooks/useTelegram";

interface FoodItem { id:number; name:string; calories:number; protein:number; fat:number; carbs:number; fiber:number; salt:number; water:number; servingSize:number; category:string; }
interface Profile { id:number; name:string; dailyCaloriesGoal:number; dailyProteinGoal:number; dailyFatGoal:number; dailyCarbsGoal:number; }
interface AddEntryModalProps { isOpen:boolean; onClose:()=>void; date:string; profile:Profile|null; onAdded:()=>void; }

const MEAL_TYPES = [
  { value:"breakfast", label:"Завтрак", emoji:"🌅", gradient:"from-amber-400 to-orange-500" },
  { value:"lunch", label:"Обед", emoji:"☀️", gradient:"from-emerald-400 to-teal-500" },
  { value:"dinner", label:"Ужин", emoji:"🌙", gradient:"from-violet-400 to-indigo-500" },
  { value:"snack", label:"Перекус", emoji:"🍎", gradient:"from-rose-400 to-pink-500" },
];

export default function AddEntryModal({isOpen,onClose,date,profile,onAdded}:AddEntryModalProps){
  const [step,setStep]=useState<"search"|"manual">("search");
  const [searchQuery,setSearchQuery]=useState("");
  const [searchResults,setSearchResults]=useState<FoodItem[]>([]);
  const [allFoods,setAllFoods]=useState<FoodItem[]>([]);
  const [selectedFood,setSelectedFood]=useState<FoodItem|null>(null);
  const [grams,setGrams]=useState(100);
  const [mealType,setMealType]=useState("lunch");
  const [isSubmitting,setIsSubmitting]=useState(false);
  const [manualName,setManualName]=useState("");
  const [manualCalories,setManualCalories]=useState("");
  const [manualProtein,setManualProtein]=useState("");
  const [manualFat,setManualFat]=useState("");
  const [manualCarbs,setManualCarbs]=useState("");
  const {webApp}=useTelegram();

  useEffect(()=>{if(isOpen){fetch("/api/food-catalog").then(r=>r.json()).then(setAllFoods).catch(()=>{})}},[isOpen]);
  useEffect(()=>{
    if(!searchQuery.trim()){setSearchResults(allFoods.slice(0,20));return}
    const q=searchQuery.toLowerCase();
    setSearchResults(allFoods.filter(f=>f.name.toLowerCase().includes(q)).slice(0,20));
  },[searchQuery,allFoods]);

  const calc=(food:FoodItem,g:number)=>({
    calories:Math.round((food.calories/100)*g*10)/10, protein:Math.round((food.protein/100)*g*10)/10,
    fat:Math.round((food.fat/100)*g*10)/10, carbs:Math.round((food.carbs/100)*g*10)/10,
    fiber:Math.round((food.fiber/100)*g*10)/10, salt:Math.round((food.salt/100)*g*10)/10,
  });

  const submitCatalog=async()=>{
    if(!selectedFood)return;
    const n=calc(selectedFood,grams);
    setIsSubmitting(true);
    try{await fetch("/api/food-entries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({profileId:profile?.id||1,foodName:selectedFood.name,...n,grams,mealType,entryDate:date})});
    webApp?.HapticFeedback.notificationOccurred("success");
    onAdded();handleClose();
    }finally{setIsSubmitting(false)}
  };
  const submitManual=async()=>{
    if(!manualName.trim())return;
    setIsSubmitting(true);
    try{await fetch("/api/food-entries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({profileId:profile?.id||1,foodName:manualName,calories:Number(manualCalories)||0,protein:Number(manualProtein)||0,fat:Number(manualFat)||0,carbs:Number(manualCarbs)||0,fiber:0,salt:0,grams:100,mealType,entryDate:date})});
    webApp?.HapticFeedback.notificationOccurred("success");
    onAdded();handleClose();
    }finally{setIsSubmitting(false)}
  };
  const handleClose=()=>{setSearchQuery("");setSelectedFood(null);setGrams(100);setMealType("lunch");setManualName("");setManualCalories("");setManualProtein("");setManualFat("");setManualCarbs("");setStep("search");onClose()};

  if(!isOpen)return null;

  return(
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-md anim-fade-in" onClick={handleClose}/>
      <div className="relative bg-white w-full max-w-lg rounded-t-[2rem] md:rounded-3xl max-h-[92vh] overflow-y-auto anim-slide-up shadow-2xl">
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl px-5 pt-5 pb-3 border-b border-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-emerald-500"/><h2 className="text-lg font-bold text-slate-900">Добавить</h2></div>
            <button onClick={handleClose} className="press-pop p-1.5 rounded-xl hover:bg-gray-100 text-slate-400"><X className="w-5 h-5"/></button>
          </div>
          <div className="flex gap-1.5 mt-3 overflow-x-auto">
            {MEAL_TYPES.map(m=>(
              <button key={m.value} onClick={()=>{setMealType(m.value);webApp?.HapticFeedback.selectionChanged()}} className={`press-pop flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 ${mealType===m.value?`bg-gradient-to-r ${m.gradient} text-white shadow-lg`:"bg-gray-100 text-slate-500"}`}><span>{m.emoji}</span>{m.label}</button>
            ))}
          </div>
        </div>
        <div className="p-5">
          <div className="flex gap-2 mb-4">
            <button onClick={()=>setStep("search")} className={`press-pop px-4 py-2 rounded-xl text-sm font-bold transition-all ${step==="search"?"bg-slate-900 text-white shadow-lg":"bg-gray-100 text-slate-500"}`}>🔍 Каталог</button>
            <button onClick={()=>setStep("manual")} className={`press-pop px-4 py-2 rounded-xl text-sm font-bold transition-all ${step==="manual"?"bg-slate-900 text-white shadow-lg":"bg-gray-100 text-slate-500"}`}>✏️ Вручную</button>
          </div>

          {step==="search"&&(<>
            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
              <input type="text" placeholder="Поиск продуктов..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 border border-gray-100 transition-all"/>
            </div>
            {!selectedFood?(
              <div className="space-y-1 max-h-60 overflow-y-auto">
                {searchResults.length===0&&<p className="text-sm text-slate-300 text-center py-8">Ничего не найдено</p>}
                {searchResults.map((food,i)=>(
                  <button key={food.id} onClick={()=>{setSelectedFood(food);setGrams(food.servingSize);webApp?.HapticFeedback.selectionChanged()}} className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-emerald-50/60 transition text-left group hover-lift anim-fade-up stagger-${Math.min(i+1,5)}`}>
                    <div><p className="text-sm font-semibold text-slate-800 group-hover:text-emerald-700 transition">{food.name}</p><p className="text-[10px] text-slate-300 mt-0.5">{food.category} · {food.servingSize}г</p></div>
                    <div className="text-right"><p className="text-sm font-bold text-emerald-600">{food.calories}<span className="text-[10px] text-slate-300 ml-0.5">ккал</span></p></div>
                  </button>
                ))}
              </div>
            ):(
              <div className="space-y-4 anim-scale-in">
                <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100/50">
                  <p className="font-bold text-emerald-800">{selectedFood.name}</p>
                  <p className="text-xs text-emerald-500/70 mt-1">на 100г: {selectedFood.calories} ккал · Б{selectedFood.protein} · Ж{selectedFood.fat} · У{selectedFood.carbs}</p>
                </div>
                <div><label className="text-xs font-bold text-slate-600">Граммы</label><input type="number" value={grams} onChange={e=>setGrams(Number(e.target.value)||0)} min={1} className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 border border-gray-100 transition"/></div>
                {grams>0&&(
                  <div className="grid grid-cols-4 gap-1.5 anim-fade-up">
                    {[{l:"Кал",v:calc(selectedFood,grams).calories,c:"emerald"},{l:"Бел",v:calc(selectedFood,grams).protein,c:"sky"},{l:"Жир",v:calc(selectedFood,grams).fat,c:"amber"},{l:"Угл",v:calc(selectedFood,grams).carbs,c:"rose"}].map(n=>(
                      <div key={n.l} className="text-center p-2 bg-gray-50 rounded-xl">
                        <p className="text-base font-black text-slate-700 tabular">{Math.round(n.v*10)/10}</p>
                        <p className="text-[9px] text-slate-400">{n.l}</p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <button onClick={()=>setSelectedFood(null)} className="press-pop flex-1 py-3 rounded-2xl text-sm font-bold bg-gray-100 text-slate-500">←</button>
                  <button onClick={submitCatalog} disabled={isSubmitting||grams<=0} className="press-pop flex-1 py-3 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-1.5">
                    {isSubmitting?<Loader2 className="w-4 h-4 animate-spin"/>:<Plus className="w-4 h-4"/>}Добавить
                  </button>
                </div>
              </div>
            )}
          </>)}

          {step==="manual"&&(
            <div className="space-y-3 anim-fade-up">
              <div><label className="text-xs font-bold text-slate-600">Название</label><input type="text" value={manualName} onChange={e=>setManualName(e.target.value)} placeholder="Овсянка с ягодами" className="w-full mt-1 px-4 py-3 bg-gray-50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 border border-gray-100"/></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="text-xs font-bold text-emerald-600">🔥 Ккал</label><input type="number" value={manualCalories} onChange={e=>setManualCalories(e.target.value)} className="w-full mt-1 px-4 py-3 bg-emerald-50/50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 border border-emerald-100/50"/></div>
                <div><label className="text-xs font-bold text-sky-600">🐟 Белки</label><input type="number" value={manualProtein} onChange={e=>setManualProtein(e.target.value)} className="w-full mt-1 px-4 py-3 bg-sky-50/50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-sky-500/20 border border-sky-100/50"/></div>
                <div><label className="text-xs font-bold text-amber-600">💧 Жиры</label><input type="number" value={manualFat} onChange={e=>setManualFat(e.target.value)} className="w-full mt-1 px-4 py-3 bg-amber-50/50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-amber-500/20 border border-amber-100/50"/></div>
                <div><label className="text-xs font-bold text-rose-600">🌾 Углеводы</label><input type="number" value={manualCarbs} onChange={e=>setManualCarbs(e.target.value)} className="w-full mt-1 px-4 py-3 bg-rose-50/50 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-rose-500/20 border border-rose-100/50"/></div>
              </div>
              <button onClick={submitManual} disabled={isSubmitting||!manualName.trim()} className="press-pop w-full py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-1.5">
                {isSubmitting?<Loader2 className="w-4 h-4 animate-spin"/>:<Plus className="w-4 h-4"/>}Добавить
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

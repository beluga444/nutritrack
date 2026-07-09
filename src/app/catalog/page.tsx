"use client";

import { useState, useEffect } from "react";
import { Search, BookOpen, Loader2, Sparkles } from "lucide-react";
import Navigation from "@/components/Navigation";
import PWAProvider from "@/components/PWAProvider";

interface FoodItem {
  id: number;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  servingSize: number;
  category: string;
}

const CATEGORY_STYLES: Record<string, { gradient: string; bg: string; icon: string }> = {
  "Мясо": { gradient: "from-red-400 to-red-500", bg: "bg-red-500/10", icon: "🥩" },
  "Рыба": { gradient: "from-sky-400 to-sky-500", bg: "bg-sky-500/10", icon: "🐟" },
  "Яйца": { gradient: "from-amber-400 to-amber-500", bg: "bg-amber-500/10", icon: "🥚" },
  "Молочные": { gradient: "from-blue-400 to-blue-500", bg: "bg-blue-500/10", icon: "🥛" },
  "Крупы": { gradient: "from-yellow-400 to-orange-400", bg: "bg-orange-500/10", icon: "🌾" },
  "Хлеб": { gradient: "from-orange-400 to-orange-500", bg: "bg-orange-500/10", icon: "🍞" },
  "Овощи": { gradient: "from-emerald-400 to-emerald-500", bg: "bg-emerald-500/10", icon: "🥦" },
  "Фрукты": { gradient: "from-green-400 to-emerald-400", bg: "bg-emerald-500/10", icon: "🍎" },
  "Орехи": { gradient: "from-yellow-500 to-amber-500", bg: "bg-amber-500/10", icon: "🥜" },
  "Бобовые": { gradient: "from-lime-400 to-green-500", bg: "bg-lime-500/10", icon: "🫘" },
  "Масло": { gradient: "from-yellow-400 to-yellow-500", bg: "bg-yellow-500/10", icon: "🫒" },
  "Добавки": { gradient: "from-violet-400 to-violet-500", bg: "bg-violet-500/10", icon: "💊" },
  "Другое": { gradient: "from-gray-400 to-gray-500", bg: "bg-gray-500/10", icon: "🍽️" },
};

export default function CatalogPage() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [filteredFoods, setFilteredFoods] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchFoods = async () => {
      try {
        await fetch("/api/food-catalog?seed=true");
        const res = await fetch("/api/food-catalog");
        const data = await res.json();
        setFoods(data);
        setFilteredFoods(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFoods();
  }, []);

  useEffect(() => {
    let result = foods;
    if (selectedCategory) {
      result = result.filter((f) => f.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((f) => f.name.toLowerCase().includes(q));
    }
    setFilteredFoods(result);
  }, [searchQuery, selectedCategory, foods]);

  const categories = Array.from(new Set(foods.map((f) => f.category))).sort();

  return (
    <PWAProvider>
    <div className="min-h-screen bg-mesh pb-28 md:pb-8">
      <Navigation />

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className={`anim-fade-up ${mounted ? "" : "opacity-0"}`}>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Каталог продуктов</h1>
            </div>
          </div>
          <p className="text-sm text-slate-400 mb-6 ml-13">
            Справочник КБЖУ · {foods.length} продуктов
          </p>
        </div>

        {/* Search */}
        <div className={`relative mb-5 anim-fade-up stagger-1 ${mounted ? "" : "opacity-0"}`}>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск продуктов..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 glass-card rounded-2xl text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all duration-300"
          />
        </div>

        {/* Category filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-4 px-4">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 press-scale ${
              !selectedCategory
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                : "glass-card text-slate-500 hover:text-slate-700"
            }`}
          >
            ✨ Все
          </button>
          {categories.map((cat) => {
            const style = CATEGORY_STYLES[cat] || CATEGORY_STYLES["Другое"];
            return (
              <button
                key={cat}
                onClick={() =>
                  setSelectedCategory(selectedCategory === cat ? null : cat)
                }
                className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 press-scale ${
                  selectedCategory === cat
                    ? `bg-gradient-to-r ${style.gradient} text-white shadow-lg`
                    : "glass-card text-slate-500 hover:text-slate-700"
                }`}
              >
                {style.icon} {cat}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="text-center py-20 anim-fade-up">
            <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-violet-100 to-violet-50 flex items-center justify-center mb-5 anim-float shadow-lg shadow-violet-500/10">
              <Sparkles className="w-12 h-12 text-violet-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700">Ничего не найдено</h3>
            <p className="text-sm text-slate-400 mt-2">Попробуйте другой запрос</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFoods.map((food, i) => {
              const style = CATEGORY_STYLES[food.category] || CATEGORY_STYLES["Другое"];
              return (
                <div
                  key={food.id}
                  className={`glass-card rounded-2xl p-4 hover-lift anim-fade-up ${mounted ? "" : "opacity-0"} stagger-${Math.min((i % 8) + 1, 8)}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${style.bg} flex items-center justify-center text-lg`}>
                        {style.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{food.name}</h3>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-gradient-to-r ${style.gradient} text-white`}
                        >
                          {food.category}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-emerald-600">{food.calories}</p>
                      <p className="text-[9px] text-slate-300 font-semibold">ккал/100г</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2.5 bg-gradient-to-br from-sky-50 to-sky-100/50 rounded-xl">
                      <p className="text-sm font-black text-sky-600">{food.protein}</p>
                      <p className="text-[9px] text-sky-400 font-semibold">Белки</p>
                    </div>
                    <div className="text-center p-2.5 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl">
                      <p className="text-sm font-black text-amber-600">{food.fat}</p>
                      <p className="text-[9px] text-amber-400 font-semibold">Жиры</p>
                    </div>
                    <div className="text-center p-2.5 bg-gradient-to-br from-rose-50 to-rose-100/50 rounded-xl">
                      <p className="text-sm font-black text-rose-600">{food.carbs}</p>
                      <p className="text-[9px] text-rose-400 font-semibold">Углеводы</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-300 mt-2.5 font-medium">
                    Стандартная порция: <span className="text-slate-500 font-semibold">{food.servingSize}г</span>
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
    </PWAProvider>
  );
}

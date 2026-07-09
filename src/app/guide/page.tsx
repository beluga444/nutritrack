"use client";

import Navigation from "@/components/Navigation";
import PWAProvider from "@/components/PWAProvider";
import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen, Dumbbell, Utensils, Droplets, Ruler, Activity, Heart, Baby, ArrowRightLeft, TrendingUp, TrendingDown, Minus } from "lucide-react";

const SECTIONS = [
  {
    id: "progress",
    title: "📊 Как следить за прогрессом",
    icon: TrendingUp,
    color: "from-emerald-400 to-emerald-600",
    content: [
      {
        title: "👁️ По зеркалу и фото",
        text: "Самый наглядный способ. Делайте фото каждую неделю в одно время, при одинаковом освещении. Сравнивайте — вы увидите изменения раньше, чем весы.",
      },
      {
        title: "📏 По замерам",
        text: "Измеряйте обхваты: талия, грудь, бёдра, руки, бёдра. Записывайте раз в 2 недели. Талия уменьшается — вы теряете жир, даже если вес стоит.",
      },
      {
        title: "⚖️ По весу",
        text: "Вес — не главный показатель! Мышцы тяжелее жира. При тренировках вес может расти, а жир уходить. Взвешивайтесь раз в неделю утром натощак.",
      },
      {
        title: "💪 По силовым",
        text: "Растут рабочие веса → растут мышцы. Если вы жмёте больше, тянете больше — прогресс есть, даже если вес не меняется.",
      },
      {
        title: "👖 По одежде",
        text: "Старая одежда — отличный маркер. Если джинсы стали свободнее в талии, а в бёдрах сидят — вы теряете жир.",
      },
    ],
  },
  {
    id: "transition",
    title: "🔄 Как правильно переходить между режимами",
    icon: ArrowRightLeft,
    color: "from-violet-400 to-indigo-600",
    content: [
      {
        title: "🔄 С сушки на поддержание",
        text: "Поднимайте калории на 100-150 в неделю. Не возвращайтесь сразу к ТДЕЕ — это вызовет отёки и резкий набор жира. За 3-4 недели выйдите на поддержание.",
      },
      {
        title: "🔄 С сушки на рекомпозицию",
        text: "Поднять белок до 2г/кг, калории на 200 выше текущих. Добавить силовые тренировки. Жир будет уходить, мышцы — расти при небольшом профиците.",
      },
      {
        title: "🔄 С рекомпозиции на набор",
        text: "Добавьте 150-200 ккал в неделю. Белок держите 1.8-2г/кг. Увеличьте углеводы — это главный драйвер роста. Жиры не опускайте ниже 0.8г/кг.",
      },
      {
        title: "🔄 С набора на сушку",
        text: "Урезайте на 200-300 ккал в неделю. Белок поднимите до 2.2г/кг для сохранения мышц. Жиры не ниже 0.6г/кг. Урезайте в первую очередь углеводы и жиры.",
      },
      {
        title: "⚠️ Главное правило",
        text: "Никогда не меняйте калораж резко (±500+ за раз). Организм воспринимает это как стресс → гормональный сбой, задержка воды, потеря мышц. Плавность — ключ к успеху.",
      },
    ],
  },
  {
    id: "refeeds",
    title: "🍞 Углеводные загрузки и рефиды",
    icon: Utensils,
    color: "from-amber-400 to-orange-600",
    content: [
      {
        title: "Что такое рефид?",
        text: "Это плановое повышение углеводов на 1-2 дня. Цель — восполнить гликоген, поднять лептин, снизить кортизол, «перезапустить» метаболизм.",
      },
      {
        title: "Когда нужен рефид?",
        text: "Если вы на дефиците более 4 недель. Симптомы: упали силы, нет энергии, вес стоит 2+ недели, постоянно мёрзнете, плохое настроение.",
      },
      {
        title: "Как делать рефид",
        text: "Поднимите углеводы до уровня ТДЕЕ или на 20-30% выше. Белок и жиры оставьте как обычно. Длительность: 1 день при лёгком дефиците, 2 дня при длительном.",
      },
      {
        title: "Чего НЕ делать на рефиде",
        text: "Не ешьте всё подряд! Это контролируемое повышение углеводов, а не читмил. Жиры должны быть минимальны — они мешают гликогену восстанавливаться.",
      },
    ],
  },
  {
    id: "adjustment",
    title: "⚖️ Как подстраивать калораж под себя",
    icon: Activity,
    color: "from-sky-400 to-blue-600",
    content: [
      {
        title: "Формулы — это старт",
        text: "Приложение считает примерно. Ваш реальный расход может отличаться на ±15%. Это нормально — подстраивайтесь по результатам.",
      },
      {
        title: "Как урезать калораж",
        text: "Урежайте углеводы первыми (на 50г = 200 ккал). Белок не трогайте — он защищает мышцы. Жиры урезайте последними, не ниже 0.6г/кг.",
      },
      {
        title: "Как добавлять калораж",
        text: "Добавляйте углеводы (крупы, фрукты) — это чистая энергия для тренировок. Если нужен вес — добавьте 200 ккал углеводами и следите 2 недели.",
      },
      {
        title: "Правило 2 недель",
        text: "Не меняйте калораж чаще чем раз в 2 недели. За 2 недели видно реальную тенденцию (без воды и пищи в ЖКТ). Взвешивайтесь 3 раза в неделю и берите среднее.",
      },
      {
        title: "Индикаторы правильного дефицита",
        text: "Теряете 0.5-1% веса в неделю — всё ок. Более 1.5% — слишком резко, потеряете мышцы. Менее 0.3% — урежьте ещё на 100-150 ккал.",
      },
    ],
  },
  {
    id: "pregnancy",
    title: "🤰 Питание при беременности и ГВ",
    icon: Baby,
    color: "from-pink-400 to-rose-600",
    content: [
      {
        title: "1 триместр",
        text: "Дополнительно +85 ккал/день. Фолиевая кислота 400мкг, железо 27мг, йод 250мкг. Фокус на качество пищи, а не количество.",
      },
      {
        title: "2 триместр",
        text: "Дополнительно +285 ккал/день. Кальций 1000мг, витамин D 600 МЕ, омега-3 (DHA 200мг). Белок не менее 1.1г/кг.",
      },
      {
        title: "3 триместр",
        text: "Дополнительно +475 ккал/день. Железо 27-30мг, белок 1.1г/кг+. Контроль соли (не более 5г), контроль веса (набор 0.3-0.5 кг/неделю).",
      },
      {
        title: "Грудное вскармливание",
        text: "Дополнительно +500 ккал/день. Белок 1.3г/кг, кальций 1000мг, жидкость 2.5-3л. Не садитесь на диету! Дефицит снижает выработку молока.",
      },
    ],
  },
];

export default function GuidePage() {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(["progress"]));

  const toggle = (id: string) => {
    const next = new Set(openSections);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpenSections(next);
  };

  return (
    <PWAProvider>
      <div className="min-h-screen bg-mesh pb-28 md:pb-8">
        <Navigation />
        <main className="max-w-3xl mx-auto px-4 py-6">
          <div className="anim-fade-up">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900">Справочник</h1>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-6 ml-13">Всё, что нужно знать о правильном питании</p>
          </div>

          <div className="space-y-3">
            {SECTIONS.map((section, si) => {
              const Icon = section.icon;
              const isOpen = openSections.has(section.id);
              return (
                <div key={section.id} className={`glass-card rounded-2xl overflow-hidden anim-fade-up stagger-${si + 1}`}>
                  <button
                    onClick={() => toggle(section.id)}
                    className="w-full flex items-center justify-between p-5 hover:bg-white/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="font-bold text-slate-800 text-left">{section.title}</span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 space-y-3 anim-fade-up">
                      {section.content.map((item, i) => (
                        <div key={i} className="p-4 bg-white/50 rounded-xl">
                          <h4 className="font-bold text-slate-800 text-sm mb-1.5">{item.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </PWAProvider>
  );
}

import { db } from "@/db";
import { foodCatalog } from "@/db/schema";
import { ilike } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SEED_FOODS = [
  { name: "Куриная грудка", calories: 165, protein: 31, fat: 3.6, carbs: 0, fiber: 0, salt: 0.07, water: 74.8, servingSize: 150, category: "Мясо" },
  { name: "Говядина", calories: 250, protein: 26, fat: 15, carbs: 0, fiber: 0, salt: 0.07, water: 59, servingSize: 150, category: "Мясо" },
  { name: "Свинина", calories: 242, protein: 19, fat: 18, carbs: 0, fiber: 0, salt: 0.05, water: 58, servingSize: 150, category: "Мясо" },
  { name: "Индейка", calories: 189, protein: 29, fat: 7, carbs: 0, fiber: 0, salt: 0.06, water: 70, servingSize: 150, category: "Мясо" },
  { name: "Рыба лосось", calories: 208, protein: 20, fat: 13, carbs: 0, fiber: 0, salt: 0.05, water: 64, servingSize: 150, category: "Рыба" },
  { name: "Тунец", calories: 130, protein: 29, fat: 1, carbs: 0, fiber: 0, salt: 0.04, water: 68, servingSize: 150, category: "Рыба" },
  { name: "Креветки", calories: 99, protein: 24, fat: 0.3, carbs: 0.2, fiber: 0, salt: 0.11, water: 75, servingSize: 100, category: "Рыба" },
  { name: "Яйцо куриное", calories: 155, protein: 13, fat: 11, carbs: 1.1, fiber: 0, salt: 0.12, water: 75, servingSize: 60, category: "Яйца" },
  { name: "Творог 5%", calories: 121, protein: 17, fat: 5, carbs: 1.8, fiber: 0, salt: 0.3, water: 72, servingSize: 200, category: "Молочные" },
  { name: "Творог обезжиренный", calories: 78, protein: 18, fat: 0.5, carbs: 3.3, fiber: 0, salt: 0.3, water: 78, servingSize: 200, category: "Молочные" },
  { name: "Греческий йогурт", calories: 59, protein: 10, fat: 0.7, carbs: 3.6, fiber: 0, salt: 0.04, water: 85, servingSize: 150, category: "Молочные" },
  { name: "Молоко 2.5%", calories: 52, protein: 2.8, fat: 2.5, carbs: 4.7, fiber: 0, salt: 0.05, water: 89, servingSize: 250, category: "Молочные" },
  { name: "Сыр твёрдый", calories: 350, protein: 25, fat: 27, carbs: 0, fiber: 0, salt: 1.7, water: 38, servingSize: 30, category: "Молочные" },
  { name: "Гречка (варёная)", calories: 92, protein: 3.4, fat: 0.6, carbs: 19.9, fiber: 2.7, salt: 0.005, water: 72, servingSize: 200, category: "Крупы" },
  { name: "Рис (варёный)", calories: 130, protein: 2.7, fat: 0.3, carbs: 28, fiber: 0.4, salt: 0.005, water: 68, servingSize: 200, category: "Крупы" },
  { name: "Овсянка (варёная)", calories: 88, protein: 3, fat: 1.5, carbs: 15, fiber: 1.7, salt: 0.005, water: 76, servingSize: 250, category: "Крупы" },
  { name: "Булгур (варёный)", calories: 83, protein: 3.1, fat: 0.2, carbs: 18.6, fiber: 1.9, salt: 0.005, water: 74, servingSize: 200, category: "Крупы" },
  { name: "Макароны (варёные)", calories: 131, protein: 5, fat: 1.1, carbs: 27, fiber: 1.4, salt: 0.01, water: 64, servingSize: 200, category: "Крупы" },
  { name: "Хлеб цельнозерновой", calories: 247, protein: 13, fat: 3.2, carbs: 41, fiber: 7, salt: 0.8, water: 36, servingSize: 40, category: "Хлеб" },
  { name: "Хлеб белый", calories: 265, protein: 9, fat: 3.2, carbs: 49, fiber: 2.7, salt: 1.2, water: 36, servingSize: 40, category: "Хлеб" },
  { name: "Помидор", calories: 18, protein: 0.9, fat: 0.2, carbs: 3.9, fiber: 1.2, salt: 0.005, water: 95, servingSize: 150, category: "Овощи" },
  { name: "Огурец", calories: 15, protein: 0.7, fat: 0.1, carbs: 3.6, fiber: 0.5, salt: 0.003, water: 96, servingSize: 150, category: "Овощи" },
  { name: "Брокколи", calories: 34, protein: 2.8, fat: 0.4, carbs: 7, fiber: 2.6, salt: 0.03, water: 89, servingSize: 200, category: "Овощи" },
  { name: "Морковь", calories: 41, protein: 0.9, fat: 0.2, carbs: 10, fiber: 2.8, salt: 0.07, water: 88, servingSize: 150, category: "Овощи" },
  { name: "Картофель (варёный)", calories: 82, protein: 2, fat: 0.1, carbs: 17, fiber: 1.8, salt: 0.005, water: 77, servingSize: 200, category: "Овощи" },
  { name: "Капуста", calories: 25, protein: 1.3, fat: 0.1, carbs: 5.8, fiber: 2.5, salt: 0.03, water: 92, servingSize: 200, category: "Овощи" },
  { name: "Перец болгарский", calories: 27, protein: 1.3, fat: 0, carbs: 5.3, fiber: 1.7, salt: 0.005, water: 92, servingSize: 150, category: "Овощи" },
  { name: "Шпинат", calories: 23, protein: 2.9, fat: 0.4, carbs: 3.6, fiber: 2.2, salt: 0.08, water: 91, servingSize: 100, category: "Овощи" },
  { name: "Яблоко", calories: 52, protein: 0.3, fat: 0.2, carbs: 14, fiber: 2.4, salt: 0.002, water: 86, servingSize: 180, category: "Фрукты" },
  { name: "Банан", calories: 89, protein: 1.1, fat: 0.3, carbs: 23, fiber: 2.6, salt: 0.001, water: 75, servingSize: 120, category: "Фрукты" },
  { name: "Апельсин", calories: 47, protein: 0.9, fat: 0.1, carbs: 12, fiber: 2.4, salt: 0.002, water: 87, servingSize: 180, category: "Фрукты" },
  { name: "Груша", calories: 57, protein: 0.4, fat: 0.1, carbs: 15, fiber: 3.1, salt: 0.002, water: 84, servingSize: 180, category: "Фрукты" },
  { name: "Клубника", calories: 32, protein: 0.7, fat: 0.3, carbs: 7.7, fiber: 2, salt: 0.001, water: 91, servingSize: 150, category: "Фрукты" },
  { name: "Голубика", calories: 57, protein: 0.7, fat: 0.3, carbs: 14, fiber: 2.4, salt: 0.001, water: 84, servingSize: 100, category: "Фрукты" },
  { name: "Авокадо", calories: 160, protein: 2, fat: 15, carbs: 9, fiber: 6.7, salt: 0.007, water: 73, servingSize: 100, category: "Фрукты" },
  { name: "Миндаль", calories: 579, protein: 21, fat: 50, carbs: 22, fiber: 12.5, salt: 0.003, water: 4, servingSize: 30, category: "Орехи" },
  { name: "Грецкий орех", calories: 654, protein: 15, fat: 65, carbs: 14, fiber: 6.7, salt: 0.002, water: 4, servingSize: 30, category: "Орехи" },
  { name: "Арахис", calories: 567, protein: 26, fat: 49, carbs: 16, fiber: 8.5, salt: 0.18, water: 7, servingSize: 30, category: "Орехи" },
  { name: "Семена чиа", calories: 486, protein: 17, fat: 31, carbs: 42, fiber: 34, salt: 0.003, water: 6, servingSize: 15, category: "Орехи" },
  { name: "Чечевица (варёная)", calories: 116, protein: 9, fat: 0.4, carbs: 20, fiber: 7.9, salt: 0.003, water: 70, servingSize: 200, category: "Бобовые" },
  { name: "Нут (варёный)", calories: 164, protein: 8.9, fat: 2.6, carbs: 27, fiber: 7.6, salt: 0.01, water: 60, servingSize: 200, category: "Бобовые" },
  { name: "Фасоль красная (варёная)", calories: 127, protein: 8.7, fat: 0.5, carbs: 22, fiber: 6.4, salt: 0.003, water: 67, servingSize: 200, category: "Бобовые" },
  { name: "Мёд", calories: 304, protein: 0.3, fat: 0, carbs: 82, fiber: 0.2, salt: 0.04, water: 17, servingSize: 15, category: "Другое" },
  { name: "Оливковое масло", calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0, salt: 0.002, water: 0, servingSize: 15, category: "Масло" },
  { name: "Тофу", calories: 76, protein: 8, fat: 4.8, carbs: 1.9, fiber: 0.3, salt: 0.07, water: 83, servingSize: 150, category: "Другое" },
  { name: "Протеин сывороточный", calories: 400, protein: 80, fat: 3, carbs: 6, fiber: 0, salt: 0.3, water: 4, servingSize: 30, category: "Добавки" },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");
  const seed = searchParams.get("seed");

  if (seed === "true") {
    const existing = await db.select().from(foodCatalog).limit(1);
    if (existing.length === 0) {
      await db.insert(foodCatalog).values(
        SEED_FOODS.map((f) => ({
          name: f.name,
          calories: f.calories,
          protein: f.protein,
          fat: f.fat,
          carbs: f.carbs,
          fiber: f.fiber,
          salt: f.salt,
          water: f.water,
          servingSize: f.servingSize,
          category: f.category,
        }))
      );
    }
    return NextResponse.json({ seeded: true });
  }

  if (search) {
    const foods = await db.select().from(foodCatalog).where(ilike(foodCatalog.name, `%${search}%`)).limit(20);
    return NextResponse.json(foods);
  }

  const foods = await db.select().from(foodCatalog).limit(100);
  return NextResponse.json(foods);
}

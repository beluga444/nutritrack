// Pure calculations — NO database imports (safe for client components)

// Activity coefficient descriptions
export const ACTIVITY_LEVELS = [
  { value: 1.2, label: "Сидячий образ жизни", description: "Минимальная активность, офисная работа, почти нет движения" },
  { value: 1.375, label: "Лёгкая активность", description: "1-3 тренировки в неделю или лёгкая физическая работа" },
  { value: 1.55, label: "Умеренная активность", description: "3-5 тренировок в неделю или работа на ногах" },
  { value: 1.725, label: "Высокая активность", description: "5-7 интенсивных тренировок в неделю или физический труд" },
  { value: 1.9, label: "Экстремальная активность", description: "2+ тренировки в день, профессиональный спорт или тяжёлый физический труд" },
];

// Calculate BMR using Mifflin-St Jeor
export function calculateBMR(
  gender: "male" | "female",
  weight: number,
  height: number,
  age: number
): number {
  if (gender === "male") {
    return Math.round(10 * weight + 6.25 * height - 5 * age + 5);
  }
  return Math.round(10 * weight + 6.25 * height - 5 * age - 161);
}

// Calculate TDEE
export function calculateTDEE(
  bmr: number,
  activityCoefficient: number,
  isPregnant: boolean,
  isNursing: boolean,
  trimester?: number
): number {
  let tdee = bmr * activityCoefficient;
  if (isPregnant) {
    if (trimester === 1) tdee += 85;
    else if (trimester === 2) tdee += 285;
    else if (trimester === 3) tdee += 475;
  }
  if (isNursing) tdee += 500;
  return Math.round(tdee);
}

// Calculate macros
export function calculateMacros(tdee: number, goal: "lose" | "maintain" | "gain") {
  let calories = tdee;
  if (goal === "lose") calories = tdee - 500;
  if (goal === "gain") calories = tdee + 300;

  const protein = Math.round((calories * 0.30) / 4);
  const fat = Math.round((calories * 0.25) / 9);
  const carbs = Math.round((calories * 0.45) / 4);
  return { calories: Math.round(calories), protein, fat, carbs, fiber: 30, salt: 5, water: 2500 };
}

// Smart activity coefficient guesser from text
export function guessActivityFromText(text: string): { coefficient: number; level: string } {
  const lower = text.toLowerCase();
  const keywords: Record<string, { coefficient: number; level: string }> = {
    "сидяч": { coefficient: 1.2, level: "Сидячий образ жизни" },
    "офис": { coefficient: 1.2, level: "Сидячий образ жизни" },
    "не трениру": { coefficient: 1.2, level: "Сидячий образ жизни" },
    "лёгк": { coefficient: 1.375, level: "Лёгкая активность" },
    "легк": { coefficient: 1.375, level: "Лёгкая активность" },
    "1 раз": { coefficient: 1.375, level: "Лёгкая активность" },
    "2 раз": { coefficient: 1.375, level: "Лёгкая активность" },
    "йога": { coefficient: 1.375, level: "Лёгкая активность" },
    "прогулк": { coefficient: 1.375, level: "Лёгкая активность" },
    "3 раз": { coefficient: 1.55, level: "Умеренная активность" },
    "4 раз": { coefficient: 1.55, level: "Умеренная активность" },
    "зал": { coefficient: 1.55, level: "Умеренная активность" },
    "трениру": { coefficient: 1.55, level: "Умеренная активность" },
    "фитнес": { coefficient: 1.55, level: "Умеренная активность" },
    "бег": { coefficient: 1.55, level: "Умеренная активность" },
    "5 раз": { coefficient: 1.725, level: "Высокая активность" },
    "6 раз": { coefficient: 1.725, level: "Высокая активность" },
    "каждый день": { coefficient: 1.725, level: "Высокая активность" },
    "интенсивн": { coefficient: 1.725, level: "Высокая активность" },
    "кроссфит": { coefficient: 1.725, level: "Высокая активность" },
    "строитель": { coefficient: 1.725, level: "Высокая активность" },
    "курьер": { coefficient: 1.725, level: "Высокая активность" },
    "2 тренировк": { coefficient: 1.9, level: "Экстремальная активность" },
    "профессионал": { coefficient: 1.9, level: "Экстремальная активность" },
    "спортсмен": { coefficient: 1.9, level: "Экстремальная активность" },
    "соревнов": { coefficient: 1.9, level: "Экстремальная активность" },
    "марафон": { coefficient: 1.9, level: "Экстремальная активность" },
  };
  for (const [key, val] of Object.entries(keywords)) {
    if (lower.includes(key)) return val;
  }
  return { coefficient: 1.55, level: "Умеренная активность" };
}

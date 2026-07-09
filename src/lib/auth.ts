import { db } from "@/db";
import { users, profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

// Adjective-noun combos for memorable codes
const ADJECTIVES = [
  "ТИГР", "ВОЛК", "ЛИСА", "ОРЁЛ", "СОКОЛ", "МЕДВЕДЬ", "РЫСЬ", "БАРС",
  "ЛЕВ", "КУНИЦА", "СОБОЛЬ", "ГОРНОСТАЙ", "ЯГУАР", "ПАНТЕРА", "ПУМА", "КАБАН",
  "ФЕНИКС", "ЦАПЛЯ", "ЖУРАВЛЬ", "АИСТ", "СОЛОВЕЙ", "ЖАВОРОНОК", "ЛАСТОЧКА", "СТРИЖ",
  "ДРАКОН", "ГРИФОН", "ПЕГАС", "ЕДИНОРОГ", "ВЕПРЬ", "ОЛЕНЬ", "ЛОСЬ", "МАНГУСТ",
];

const NUMBERS = () =>
  String(Math.floor(1000 + Math.random() * 9000));

export function generateCode(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  return `${adj}-${NUMBERS()}`;
}

export async function getUserFromCookie(): Promise<{
  id: number;
  code: string;
} | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("nutritrack_user_id");

  if (!sessionCookie?.value) return null;

  const userId = parseInt(sessionCookie.value, 10);
  if (isNaN(userId)) return null;

  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (user.length === 0) return null;

  return { id: user[0].id, code: user[0].code };
}

export async function getOrCreateProfile(userId: number) {
  let profile = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);

  if (profile.length === 0) {
    const inserted = await db
      .insert(profiles)
      .values({
        userId,
        name: "Пользователь",
        dailyCaloriesGoal: 2000,
        dailyProteinGoal: 150,
        dailyFatGoal: 65,
        dailyCarbsGoal: 250,
      })
      .returning();
    profile = inserted;
  }

  return profile[0];
}

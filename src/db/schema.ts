import {
  pgTable,
  serial,
  text,
  integer,
  real,
  timestamp,
  date,
  boolean,
} from "drizzle-orm/pg-core";

// Users - anonymous accounts identified by a unique shareable code
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User profiles with extended metrics and daily nutrition goals
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  name: text("name").default("Пользователь"),
  // Body metrics
  gender: text("gender").default("male"), // male, female
  age: integer("age"),
  height: integer("height"), // cm
  weight: real("weight"), // kg
  bodyFat: real("body_fat"), // percentage
  activityCoefficient: real("activity_coefficient").default(1.55), // 1.0 - 2.0
  // Special conditions
  isPregnant: boolean("is_pregnant").default(false),
  isNursing: boolean("is_nursing").default(false),
  pregnancyTrimester: integer("pregnancy_trimester"), // 1, 2, 3
  // Daily goals
  dailyCaloriesGoal: integer("daily_calories_goal").default(2000),
  dailyProteinGoal: integer("daily_protein_goal").default(150),
  dailyFatGoal: integer("daily_fat_goal").default(65),
  dailyCarbsGoal: integer("daily_carbs_goal").default(250),
  dailyFiberGoal: integer("daily_fiber_goal").default(30),
  dailyWaterGoal: integer("daily_water_goal").default(2500), // ml
  dailySaltGoal: integer("daily_salt_goal").default(5), // g
  dailyStepsGoal: integer("daily_steps_goal").default(10000),
  createdAt: timestamp("created_at").defaultNow(),
});

// Food catalog – predefined food items with extended nutritional info per 100g
export const foodCatalog = pgTable("food_catalog", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  fat: real("fat").notNull(),
  carbs: real("carbs").notNull(),
  fiber: real("fiber").default(0),
  salt: real("salt").default(0),
  water: real("water").default(0),
  servingSize: real("serving_size").default(100),
  category: text("category").default("Другое"),
});

// Daily food diary entries with extended nutrients
export const foodEntries = pgTable("food_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  foodName: text("food_name").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  fat: real("fat").notNull(),
  carbs: real("carbs").notNull(),
  fiber: real("fiber").default(0),
  salt: real("salt").default(0),
  water: real("water").default(0),
  grams: real("grams").notNull().default(100),
  mealType: text("meal_type").notNull().default("snack"),
  entryDate: date("entry_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Daily tracking (water, steps, weight)
export const dailyTracking = pgTable("daily_tracking", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  entryDate: date("entry_date").notNull(),
  waterMl: integer("water_ml").default(0),
  steps: integer("steps").default(0),
  weightKg: real("weight_kg"),
  createdAt: timestamp("created_at").defaultNow(),
});

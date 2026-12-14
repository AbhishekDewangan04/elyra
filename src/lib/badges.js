import { db } from "@/lib/db";
import { toast } from "sonner";

export const BADGES = [
  { key: "streak_7", label: "7-day streak", hint: "Chat on seven days in a row." },
  { key: "messages_100", label: "100 messages", hint: "Send a hundred messages." },
  { key: "first_council", label: "First council", hint: "Run Council mode once." },
  { key: "first_capsule", label: "First capsule", hint: "Bury your first time capsule." },
];

export function badgeLabel(key) {
  return BADGES.find((badge) => badge.key === key)?.label ?? key;
}

async function hasWeekStreak() {
  try {
    const result = await db.Message.aggregate({ dateBucket: { field: "created_date", unit: "day" } });
    const days = new Set(
      (result?.rows ?? []).map((row) => String(row.date ?? row.day ?? row.created_date ?? "").slice(0, 10)),
    );
    for (let index = 0; index < 7; index += 1) {
      const day = new Date();
      day.setDate(day.getDate() - index);
      if (!days.has(day.toISOString().slice(0, 10))) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function awardBadges(trigger) {
  try {
    const page = await db.Badge.list({ limit: 50 });
    const have = new Set((page.items ?? []).map((badge) => badge.key));
    const wanted = [];
    if (!have.has("streak_7") && (await hasWeekStreak())) wanted.push("streak_7");
    if (!have.has("messages_100") && (await db.Message.count()) >= 100) wanted.push("messages_100");
    if (trigger && !have.has(trigger)) wanted.push(trigger);
    if (!wanted.length) return [];

    await db.Badge.bulkCreate(
      wanted.map((key) => ({ key, earned_date: new Date().toISOString().slice(0, 10) })),
    );
    wanted.forEach((key) => toast(`Badge earned · ${badgeLabel(key)}`, { description: "See it in Insights." }));
    return wanted;
  } catch {
    return [];
  }
}
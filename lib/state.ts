import { chapters } from "@/data/levels";
import { db } from "./db";
import { Submission } from "./models";
export const flat = chapters.flatMap((c) => c.levels.map((l) => ({ ...l, chapterId: c.id })));
export type Status = "locked" | "open" | "pending" | "passed";
// A level is open only when the one before it (across chapters too) has been passed.
export async function levelStates(userId: string) {
  await db();
  const subs = await Submission.find({ userId }).lean();
  const has = (id: string, s: string) => subs.some((x: any) => x.levelId === id && x.status === s);
  return flat.map((l, i): typeof l & { status: Status } => {
    const unlocked = i === 0 || has(flat[i - 1].id, "passed");
    const status: Status = has(l.id, "passed") ? "passed" : !unlocked ? "locked" : has(l.id, "pending") ? "pending" : "open";
    return { ...l, status };
  });
}
export const chaptersDone = (states: { chapterId: string; status: string }[]) =>
  chapters.filter((c) => states.filter((l) => l.chapterId === c.id).every((l) => l.status === "passed")).length;

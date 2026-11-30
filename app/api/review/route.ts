import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Submission, User } from "@/lib/models";
import { chaptersDone, flat, levelStates } from "@/lib/state";
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "instructor") return Response.json({ error: "Instructors only." }, { status: 403 });
  const { id, status, feedback } = await req.json();
  if (!["passed", "failed"].includes(status)) return Response.json({ error: "Invalid decision." }, { status: 400 });
  await db();
  const sub: any = await Submission.findOneAndUpdate({ _id: id, status: "pending" }, { status, feedback: feedback || "" }, { new: true });
  if (!sub) return Response.json({ error: "Already reviewed." }, { status: 404 });
  if (status === "passed") await User.updateOne({ _id: sub.userId }, { $inc: { coins: Math.round((flat.find((l) => l.id === sub.levelId)?.coins ?? 0) * (1 + Math.min(0.25, 0.05 * chaptersDone(await levelStates(String(sub.userId)))))) } });
  return Response.json({ ok: true });
}

import { getSession } from "@/lib/auth";
import { Submission, User } from "@/lib/models";
import { chaptersDone, levelStates } from "@/lib/state";
import { meterView } from "@/lib/meters";
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { levelId, code, results } = await req.json();
  const states = await levelStates(s.id);
  const lv = states.find((l) => l.id === levelId);
  if (!lv || lv.mode !== "auto" || !lv.tests || lv.status !== "open") return Response.json({ error: "This level can't be passed right now." }, { status: 403 });
  if (!Array.isArray(results) || results.length !== lv.tests.length || !results.every((r) => r === true)) return Response.json({ error: "Not all checks passed." }, { status: 400 });
  await Submission.create({ userId: s.id, levelId, code: String(code).slice(0, 20000), status: "passed", feedback: "Auto-checked" });
  // Rank bonus: +5% per finished chapter. In-the-zone bonus: +15% with energy and battery both at 70 or more.
  const m = meterView(await User.findById(s.id));
  const zone = m.energy >= 70 && m.battery >= 70;
  const coins = Math.round(lv.coins * (1 + (zone ? 0.15 : 0) + Math.min(0.25, 0.05 * chaptersDone(states))));
  await User.updateOne({ _id: s.id }, { $inc: { coins } });
  return Response.json({ ok: true, coins, zone });
}

import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Attempt, User } from "@/lib/models";
import { runCost, settle } from "@/lib/meters";
import { flat } from "@/lib/state";
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { levelId, passed, flag } = await req.json();
  if (!flat.some((l) => l.id === levelId)) return Response.json({ error: "Unknown level." }, { status: 400 });
  await db();
  const inc: Record<string, number> = flag ? { flags: 1 } : passed ? { runs: 1 } : { runs: 1, fails: 1 };
  await Attempt.updateOne({ userId: s.id, levelId }, { $inc: inc, $set: { lastAt: new Date() } }, { upsert: true });
  if (!flag) { // every Run and check costs a little energy and battery
    const u: any = await User.findById(s.id);
    if (u) { const st = settle(u), c = runCost(u.owned ?? []);
      await User.updateOne({ _id: s.id }, { $set: { energy: Math.max(0, st.energy - c.energy), battery: Math.max(0, st.battery - c.battery), meterAt: new Date(st.at) } }); }
  }
  return Response.json({ ok: true });
}

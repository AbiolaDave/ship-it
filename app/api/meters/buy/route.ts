import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
import { settle } from "@/lib/meters";
const COST: Record<string, number> = { snack: 5, drink: 8, charge: 8, gen: 15 };
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { id } = await req.json();
  if (!(id in COST)) return Response.json({ error: "Unknown item." }, { status: 400 });
  await db();
  const u: any = await User.findById(s.id);
  const st = settle(u), now = Date.now();
  const set: any = { energy: st.energy, battery: st.battery, meterAt: new Date(st.at) };
  if (id === "snack") set.energy = Math.min(100, st.energy + 40);
  if (id === "drink") set.energy = Math.min(100, st.energy + 60);
  if (id === "charge") set.battery = Math.min(100, st.battery + 60);
  if (id === "gen") set.genUntil = new Date(now + 30 * 60000);
  const r = await User.updateOne({ _id: s.id, coins: { $gte: COST[id] } }, { $inc: { coins: -COST[id] }, $set: set });
  if (!r.modifiedCount) return Response.json({ error: "Not enough coins." }, { status: 402 });
  return Response.json({ ok: true });
}

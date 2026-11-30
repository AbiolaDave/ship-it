import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Redemption, Reward, User } from "@/lib/models";
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  await db();
  const rw: any = await Reward.findOne({ _id: (await req.json()).rewardId, active: true });
  if (!rw) return Response.json({ error: "This reward is no longer available." }, { status: 404 });
  const r = await User.updateOne({ _id: s.id, coins: { $gte: rw.cost } }, { $inc: { coins: -rw.cost } });
  if (!r.modifiedCount) return Response.json({ error: "Not enough coins yet." }, { status: 402 });
  await Redemption.create({ userId: s.id, rewardTitle: rw.title, cost: rw.cost });
  return Response.json({ ok: true });
}

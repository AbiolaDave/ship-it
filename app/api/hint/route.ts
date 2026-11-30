import { getSession } from "@/lib/auth";
import { User } from "@/lib/models";
import { levelStates } from "@/lib/state";
const COST = 5;
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { levelId, n } = await req.json();
  const lv = (await levelStates(s.id)).find((l) => l.id === levelId);
  if (!lv || lv.status !== "open" || !lv.hints?.[n]) return Response.json({ error: "No more hints for this level." }, { status: 400 });
  const u: any = await User.findById(s.id);
  const got = (u.hints as string[]).filter((h) => h.startsWith(levelId + ":")).length;
  if (n > got) return Response.json({ error: "Unlock the earlier hint first." }, { status: 400 });
  const key = `${levelId}:${n}`;
  if (!u.hints.includes(key)) {
    const r = await User.updateOne({ _id: s.id, coins: { $gte: COST } }, { $inc: { coins: -COST }, $addToSet: { hints: key } });
    if (!r.modifiedCount) return Response.json({ error: `A hint costs ${COST} coins. Pass a level to earn more.` }, { status: 402 });
  }
  return Response.json({ hint: lv.hints[n] });
}

import { getSession } from "@/lib/auth";
import { User } from "@/lib/models";
import { db } from "@/lib/db";
import { items } from "@/data/shop";
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { itemId } = await req.json();
  const it = items.find((i) => i.id === itemId);
  if (!it) return Response.json({ error: "Item not found." }, { status: 404 });
  await db();
  const update: any = { $inc: { coins: -it.cost }, $addToSet: { owned: it.id } };
  if (it.kind === "title") update.$set = { title: it.name.replace("Title: ", "") };
  const r = await User.updateOne({ _id: s.id, coins: { $gte: it.cost }, owned: { $ne: it.id } }, update);
  if (!r.modifiedCount) return Response.json({ error: "Not enough coins, or you already own this." }, { status: 402 });
  return Response.json({ ok: true });
}

import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Reward } from "@/lib/models";
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "instructor") return Response.json({ error: "Instructors only." }, { status: 403 });
  const b = await req.json();
  await db();
  if (b.action === "toggle") {
    const r: any = await Reward.findById(b.id);
    if (r) { r.active = !r.active; await r.save(); }
    return Response.json({ ok: true });
  }
  const cost = Math.floor(Number(b.cost));
  if (!b.title?.trim() || !(cost > 0)) return Response.json({ error: "Add a title and a cost above 0." }, { status: 400 });
  await Reward.create({ title: b.title.trim(), description: b.description?.trim() ?? "", cost });
  return Response.json({ ok: true });
}

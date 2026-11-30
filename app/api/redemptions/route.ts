import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Redemption, User } from "@/lib/models";
export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "instructor") return Response.json({ error: "Instructors only." }, { status: 403 });
  const { id, status } = await req.json();
  if (!["approved", "declined"].includes(status)) return Response.json({ error: "Invalid decision." }, { status: 400 });
  await db();
  const r: any = await Redemption.findOneAndUpdate({ _id: id, status: "pending" }, { status });
  if (!r) return Response.json({ error: "Already handled." }, { status: 404 });
  if (status === "declined") await User.updateOne({ _id: r.userId }, { $inc: { coins: r.cost } }); // refund
  return Response.json({ ok: true });
}

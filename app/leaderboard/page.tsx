import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
export default async function Leaderboard() {
  const s = await getSession();
  if (!s) redirect("/");
  await db();
  const top: any[] = await User.find({ role: "student" }).sort({ coins: -1 }).limit(20).lean();
  return (
    <div>
      <Link href={s.role === "instructor" ? "/instructor" : "/map"} className="underline">Back</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Top studios</h1>
      <ol className="mt-5 grid gap-2">
        {top.map((u, i) => (
          <li key={String(u._id)} className={`flex justify-between rounded border-2 p-3 ${String(u._id) === s.id ? "border-gold bg-gold/20" : "border-ink/20 bg-white"}`}>
            <span>{i + 1}. {u.name}{u.title ? ` — ${u.title}` : ""}</span><span className="font-semibold">{u.coins} coins</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

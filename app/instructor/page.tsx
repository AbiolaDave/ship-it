import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Submission, User } from "@/lib/models";
import { flat } from "@/lib/state";
import ReviewList from "@/components/ReviewList";
import LogoutButton from "@/components/LogoutButton";
export default async function Instructor() {
  const s = await getSession();
  if (s?.role !== "instructor") redirect("/");
  await db();
  const subs: any[] = await Submission.find({ status: "pending" }).sort({ createdAt: 1 }).lean();
  const users: any[] = await User.find({ _id: { $in: subs.map((x) => x.userId) } }).lean();
  const items = subs.map((x) => ({ id: String(x._id), student: users.find((u) => String(u._id) === String(x.userId))?.name ?? "Unknown", level: flat.find((l) => l.id === x.levelId)?.title ?? x.levelId, code: x.code }));
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-3xl font-extrabold">Review queue</h1><span className="flex gap-4"><Link href="/instructor/stuck" className="underline">Stuck</Link><Link href="/instructor/rewards" className="underline">Rewards</Link><Link href="/leaderboard" className="underline">Leaderboard</Link><LogoutButton /></span></div>
      <ReviewList items={items} />
    </div>
  );
}

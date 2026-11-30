import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Redemption, Reward, User } from "@/lib/models";
import RewardAdmin from "@/components/RewardAdmin";
export default async function Rewards() {
  const s = await getSession();
  if (s?.role !== "instructor") redirect("/");
  await db();
  const rewards: any[] = await Reward.find().sort({ createdAt: -1 }).lean();
  const reqs: any[] = await Redemption.find({ status: "pending" }).sort({ createdAt: 1 }).lean();
  const users: any[] = await User.find({ _id: { $in: reqs.map((r) => r.userId) } }).lean();
  return (
    <div>
      <Link href="/instructor" className="underline">Back to review queue</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Rewards</h1>
      <RewardAdmin
        rewards={rewards.map((r) => ({ id: String(r._id), title: r.title, description: r.description, cost: r.cost, active: r.active }))}
        pending={reqs.map((r) => ({ id: String(r._id), student: users.find((u) => String(u._id) === String(r.userId))?.name ?? "Unknown", title: r.rewardTitle, cost: r.cost }))} />
    </div>
  );
}

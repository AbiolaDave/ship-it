import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Redemption, Reward, User } from "@/lib/models";
import { items } from "@/data/shop";
import BuyButton from "@/components/BuyButton";
import { chaptersDone, levelStates } from "@/lib/state";
import Studio from "@/components/Studio";
export default async function Shop() {
  const s = await getSession();
  if (!s) redirect("/");
  await db();
  const u: any = await User.findById(s.id).lean();
  const rewards: any[] = await Reward.find({ active: true }).sort({ cost: 1 }).lean();
  const mine: any[] = await Redemption.find({ userId: s.id }).sort({ createdAt: -1 }).limit(10).lean();
  const owned: string[] = u?.owned ?? [];
  const coins: number = u?.coins ?? 0;
  const card = "flex items-center justify-between gap-3 rounded border-2 border-ink/20 bg-white p-3";
  return (
    <div>
      <Link href="/map" className="underline">Back to your studio</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Shop</h1>
      <p className="mt-1 font-semibold">You have {coins} coins</p>
      <div className="mt-4 max-w-md"><Studio owned={owned} name={u?.name ?? ""} stage={chaptersDone(await levelStates(s.id))} /></div>
      <h2 className="mt-8 text-xl font-bold">Studio upgrades and titles</h2>
      <ul className="mt-3 grid gap-2">{items.map((i) => (
        <li key={i.id} className={card}>
          <span><b>{i.name}</b> — {i.cost} coins<br /><span className="text-sm">{i.note}</span></span>
          {owned.includes(i.id) ? <span className="font-semibold text-leaf">Owned</span> : <BuyButton url="/api/shop/buy" body={{ itemId: i.id }} label="Buy" disabled={coins < i.cost} />}
        </li>))}</ul>
      <h2 className="mt-8 text-xl font-bold">Rewards from your instructor</h2>
      {!rewards.length ? <p className="mt-2">No rewards listed yet. Check back soon.</p> : (
        <ul className="mt-3 grid gap-2">{rewards.map((r) => (
          <li key={String(r._id)} className={card}>
            <span><b>{r.title}</b> — {r.cost} coins{r.description && <><br /><span className="text-sm">{r.description}</span></>}</span>
            <BuyButton url="/api/shop/redeem" body={{ rewardId: String(r._id) }} label="Request" disabled={coins < r.cost} />
          </li>))}</ul>)}
      {mine.length > 0 && <>
        <h2 className="mt-8 text-xl font-bold">Your requests</h2>
        <ul className="mt-3 grid gap-1">{mine.map((m) => <li key={String(m._id)}>{m.rewardTitle}: {m.status === "pending" ? "waiting for your instructor" : m.status === "approved" ? "approved" : "declined, coins refunded"}</li>)}</ul>
      </>}
    </div>
  );
}

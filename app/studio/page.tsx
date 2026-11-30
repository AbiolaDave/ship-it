import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
import { chaptersDone, levelStates } from "@/lib/state";
import { items } from "@/data/shop";
import Studio from "@/components/Studio";
import Meters from "@/components/Meters";
import { meterView } from "@/lib/meters";
export default async function StudioPage() {
  const s = await getSession();
  if (!s) redirect("/");
  await db();
  const u: any = await User.findById(s.id).lean();
  const done = chaptersDone(await levelStates(s.id));
  const owned: string[] = u?.owned ?? [];
  const room = done >= 3 ? "Agency office" : done >= 1 ? "Corner shop" : "Roadside stall";
  const next = items.filter((i) => !owned.includes(i.id)).sort((a, b) => a.cost - b.cost)[0];
  const nextRoom = done < 1 ? "Pass every Chapter 1 level to open your corner shop." : done < 3 ? "Finish Chapter 3 to move into an agency office." : "You have the top office. Keep upgrading it.";
  const card = "rounded-2xl bg-white p-5";
  return (
    <div>
      <h1 className="text-3xl font-extrabold">{u?.name}'s studio{u?.title ? `, ${u.title}` : ""}</h1>
      <div className="mt-5"><Studio owned={owned} name={u?.name ?? ""} stage={done} power={meterView(u).power} /></div>
      <div className="mt-4"><Meters {...meterView(u)} /></div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className={card}><p className="text-sm">Coins</p><p className="text-3xl font-extrabold">{u?.coins ?? 0}</p></div>
        <div className={card}><p className="text-sm">Your space</p><p className="text-xl font-extrabold">{room}</p><p className="mt-1 text-sm">{nextRoom}</p></div>
        <div className={card}><p className="text-sm">Chapters finished</p><p className="text-3xl font-extrabold">{done} of 5</p></div>
      </div>
      <div className={`${card} mt-4 flex flex-wrap items-center justify-between gap-3`}>
        {next ? <span><b>Next upgrade: {next.name}</b> ({next.cost} coins). {next.note}</span> : <span><b>Fully upgraded.</b> Check the shop for rewards from your instructor.</span>}
        <Link href="/shop" className="rounded bg-ink px-4 py-2 font-semibold text-white">Open the shop</Link>
      </div>
    </div>
  );
}

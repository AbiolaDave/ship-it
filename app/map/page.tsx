import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
import { chaptersDone, levelStates } from "@/lib/state";
import { chapters } from "@/data/levels";
import Studio from "@/components/Studio";
import Meters from "@/components/Meters";
import { meterView } from "@/lib/meters";
const label = { locked: "Locked", open: "Ready", pending: "Waiting for review", passed: "Passed" };
const dot = { locked: "bg-sand border-ink/30", open: "bg-gold border-ink", pending: "bg-gold/40 border-ink", passed: "bg-leaf border-leaf" };
export default async function MapPage() {
  const s = await getSession();
  if (!s) redirect("/");
  await db();
  const [user, states] = [(await User.findById(s.id).lean()) as any, await levelStates(s.id)];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-extrabold">{user?.name}'s studio{user?.title ? `, ${user.title}` : ""}</h1>
        <span className="rounded-full bg-gold px-4 py-1.5 font-bold">{user?.coins ?? 0} coins</span>
      </div>
      <Link href="/studio" className="mt-4 block max-w-xl" aria-label="Open your studio"><Studio owned={user?.owned ?? []} name={user?.name ?? ""} stage={chaptersDone(states)} power={meterView(user).power} /></Link>
      <div className="mt-4 max-w-xl"><Meters {...meterView(user)} /></div>
      {chapters.map((c) => (
        <section key={c.id} className="mt-10">
          <h2 className="text-xl font-bold">{c.title}</h2>
          <ol className="mt-4 ml-3 grid gap-3 border-l-4 border-ink/30 pl-7">
            {states.filter((l) => l.chapterId === c.id).map((l) => (
              <li key={l.id} className="relative">
                <span className={`absolute top-3 border-4 ${l.boss ? "-left-[44px] h-7 w-7 rounded" : "-left-[40px] h-6 w-6 rounded-full"} ${dot[l.status]}`} aria-hidden />
                {l.status === "locked" ? (
                  <div className="rounded border-2 border-dashed border-ink/30 p-3 opacity-60">{l.title} — {label.locked}</div>
                ) : (
                  <Link href={`/level/${l.id}`} className={`block rounded border-2 p-3 ${l.status === "passed" ? "border-leaf bg-leaf/10" : "border-ink bg-white"}`}>
                    {l.boss ? "Boss: " : ""}{l.title.replace("Boss: ", "")} — {label[l.status]}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

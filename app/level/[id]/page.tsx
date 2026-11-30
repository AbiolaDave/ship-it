import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { User, Submission, Attempt } from "@/lib/models";
import Meters from "@/components/Meters";
import Recovery from "@/components/Recovery";
import { CRIT, meterView, waitMinutes } from "@/lib/meters";
import { levelStates } from "@/lib/state";
import { clients } from "@/data/levels";
import SubmitForm from "@/components/SubmitForm";
import PlayLevel from "@/components/PlayLevel";
export default async function LevelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  if (!s) redirect("/");
  const level = (await levelStates(s.id)).find((l) => l.id === id);
  if (!level) notFound();
  if (level.status === "locked") redirect("/map");
  const last: any = await Submission.findOne({ userId: s.id, levelId: id }).sort({ createdAt: -1 }).lean();
  const user: any = await User.findById(s.id).lean();
  const got = ((user?.hints ?? []) as string[]).filter((h) => h.startsWith(id + ":")).length;
  const m = meterView(user);
  const att: any = await Attempt.findOne({ userId: s.id, levelId: id }).lean();
  const resumed = !!att?.lastAt && Date.now() - +att.lastAt < 30 * 60000; // never stop someone mid-level
  const blocked = level.status === "open" && level.mode === "auto" && !resumed && (m.energy < CRIT || m.battery < CRIT);
  return (
    <div>
      <Link href="/map" className="underline">Back to your studio</Link>
      <h1 className="mt-4 text-3xl font-extrabold">{level.title}</h1>
      <div className="mt-4 rounded border-2 border-ink bg-white p-4 shadow-[6px_6px_0_#f2a900] select-none"><p className="text-sm">Client: {clients[id] ?? "A new client"}</p><p className="mt-2 text-lg">{level.brief}</p></div>
      <p className="mt-1 text-sm">Pays {level.coins} coins · You have {user?.coins ?? 0}</p>
      {level.mode === "auto" && level.status === "open" && <div className="mt-4"><Meters {...m} /></div>}
      {level.status === "passed" && <p className="mt-4 rounded bg-leaf/10 p-3">Passed. {last?.feedback && last.feedback !== "Auto-checked" ? `Instructor feedback: ${last.feedback}` : ""}</p>}
      {last?.status === "failed" && <p className="mt-4 rounded bg-brick/10 p-3">Not passed yet. Instructor feedback: {last.feedback || "No comment left."}</p>}
      {level.status === "pending" && <p className="mt-4 rounded bg-gold/20 p-3">Submitted. Your instructor will review it soon.</p>}
      {level.status === "open" && level.mode === "manual" && <SubmitForm levelId={id} />}
      {blocked && <Recovery lowEnergy={m.energy < CRIT} lowBattery={m.battery < CRIT} power={m.power} wait={waitMinutes(m)} coins={user?.coins ?? 0} />}
      {level.status === "open" && level.mode === "auto" && level.tests && !blocked && (
        <PlayLevel key={id} levelId={id} kind={level.kind!} starter={level.starter ?? ""} tests={level.tests} hints={(level.hints ?? []).slice(0, got)} hintTotal={level.hints?.length ?? 0} />
      )}
    </div>
  );
}

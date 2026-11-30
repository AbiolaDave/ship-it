import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Attempt, Submission, User } from "@/lib/models";
import { flat } from "@/lib/state";
export default async function Stuck() {
  const s = await getSession();
  if (s?.role !== "instructor") redirect("/");
  await db();
  const [attempts, subs, students]: any[][] = await Promise.all([Attempt.find().lean(), Submission.find().lean(), User.find({ role: "student" }).lean()]);
  const sum = (a: any[], k: string) => a.reduce((n, x) => n + (x[k] || 0), 0);
  const levels = flat.map((l) => {
    const a = attempts.filter((x) => x.levelId === l.id), sb = subs.filter((x) => x.levelId === l.id);
    const started = new Set([...a, ...sb].map((x) => String(x.userId)));
    const passed = new Set(sb.filter((x) => x.status === "passed").map((x) => String(x.userId)));
    const runs = sum(a, "runs");
    return { id: l.id, title: l.title, manual: l.mode === "manual", started: started.size, stuck: started.size - passed.size, failRate: runs ? Math.round((100 * sum(a, "fails")) / runs) : null,
      sentBack: sb.filter((x) => x.status === "failed").length, flags: sum(a, "flags") };
  }).filter((r) => r.started > 0).sort((a, b) => b.stuck - a.stuck || (b.failRate ?? 0) - (a.failRate ?? 0)).slice(0, 15);
  const people = students.map((u) => {
    const mine = attempts.filter((x) => String(x.userId) === String(u._id)), ms = subs.filter((x) => String(x.userId) === String(u._id));
    const times = [...mine.map((x) => +new Date(x.lastAt || 0)), ...ms.map((x) => +new Date(x.updatedAt || 0))];
    return { id: String(u._id), name: u.name, coins: u.coins ?? 0, passed: ms.filter((x) => x.status === "passed").length, flags: sum(mine, "flags"), last: Math.max(0, ...times) };
  }).sort((a, b) => a.last - b.last);
  const cell = "border-b border-ink/10 p-2 text-left";
  return (
    <div>
      <Link href="/instructor" className="underline">Back to review queue</Link>
      <h1 className="mt-4 text-3xl font-extrabold">Where students get stuck</h1>
      <p className="mt-1">Levels that started but not passed, worst first. "Fail rate" is the share of Run and check presses that failed.</p>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] bg-white text-sm">
        <thead><tr>{["Level", "Started", "Stuck", "Fail rate", "Sent back", "Paste flags"].map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
        <tbody>{levels.length ? levels.map((r) => (
          <tr key={r.id}><td className={cell}>{r.title}{r.manual ? " (manual)" : ""}</td><td className={cell}>{r.started}</td><td className={`${cell} font-bold`}>{r.stuck}</td>
            <td className={cell}>{r.failRate === null ? "n/a" : r.failRate + "%"}</td><td className={cell}>{r.sentBack}</td><td className={cell}>{r.flags}</td></tr>
        )) : <tr><td className={cell} colSpan={6}>No activity yet.</td></tr>}</tbody></table></div>
      <h2 className="mt-10 text-xl font-bold">Students (quietest first)</h2>
      <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[480px] bg-white text-sm">
        <thead><tr>{["Student", "Levels passed", "Coins", "Last active", "Paste flags"].map((h) => <th key={h} className={cell}>{h}</th>)}</tr></thead>
        <tbody>{people.map((p) => {
          const idle = !p.last || Date.now() - p.last > 7 * 864e5;
          return <tr key={p.id} className={idle ? "bg-gold/20" : ""}><td className={cell}>{p.name}</td><td className={cell}>{p.passed}</td><td className={cell}>{p.coins}</td>
            <td className={cell}>{p.last ? new Date(p.last).toLocaleDateString("en-GB") : "Never"}{idle ? " (idle)" : ""}</td><td className={cell}>{p.flags}</td></tr>;
        })}</tbody></table></div>
    </div>
  );
}

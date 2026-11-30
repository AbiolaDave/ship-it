"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type R = { id: string; title: string; description: string; cost: number; active: boolean };
type P = { id: string; student: string; title: string; cost: number };
const post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export default function RewardAdmin({ rewards, pending }: { rewards: R[]; pending: P[] }) {
  const router = useRouter(); const [err, setErr] = useState("");
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = e.currentTarget;
    const x = await post("/api/rewards", Object.fromEntries(new FormData(f)));
    const d = await x.json(); if (!x.ok) return setErr(d.error);
    setErr(""); f.reset(); router.refresh();
  }
  const act = async (url: string, body: object) => { await post(url, body); router.refresh(); };
  const f = "rounded border-2 border-ink/30 bg-white p-2";
  return (
    <div className="mt-6 grid gap-8">
      <section>
        <h2 className="text-xl font-bold">Waiting for you</h2>
        {!pending.length ? <p className="mt-2">No reward requests right now.</p> : (
          <ul className="mt-3 grid gap-2">{pending.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded border-2 border-ink/20 bg-white p-3">
              <span><b>{p.student}</b> wants "{p.title}" ({p.cost} coins)</span>
              <span className="flex gap-2">
                <button onClick={() => act("/api/redemptions", { id: p.id, status: "approved" })} className="rounded bg-leaf px-3 py-1.5 font-semibold text-white">Approve</button>
                <button onClick={() => act("/api/redemptions", { id: p.id, status: "declined" })} className="rounded bg-brick px-3 py-1.5 font-semibold text-white">Decline and refund</button>
              </span>
            </li>))}</ul>)}
      </section>
      <section>
        <h2 className="text-xl font-bold">Add a reward</h2>
        <form onSubmit={add} className="mt-3 grid gap-2">
          <input name="title" placeholder="Reward (e.g. Lunch with the instructor)" className={f} required />
          <input name="description" placeholder="Short description" className={f} />
          <input name="cost" type="number" min="1" placeholder="Cost in coins" className={f} required />
          {err && <p role="alert" className="text-brick">{err}</p>}
          <button className="rounded bg-ink p-2 font-semibold text-white">Add reward</button>
        </form>
        <ul className="mt-4 grid gap-2">{rewards.map((r) => (
          <li key={r.id} className="flex items-center justify-between rounded border-2 border-ink/20 bg-white p-3">
            <span className={r.active ? "" : "opacity-50"}><b>{r.title}</b> — {r.cost} coins{r.description ? `. ${r.description}` : ""}</span>
            <button onClick={() => act("/api/rewards", { action: "toggle", id: r.id })} className="underline">{r.active ? "Hide" : "Show"}</button>
          </li>))}</ul>
      </section>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function SubmitForm({ levelId }: { levelId: string }) {
  const [msg, setMsg] = useState(""); const router = useRouter();
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const code = `Repo: ${f.get("repo")}` + (f.get("live") ? `\nLive: ${f.get("live")}` : "") + (f.get("note") ? `\nNote: ${f.get("note")}` : "");
    const res = await fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ levelId, code }) });
    const d = await res.json();
    if (!res.ok) return setMsg(d.error);
    router.refresh();
  }
  const f = "rounded border-2 border-ink bg-white p-2";
  return (
    <form onSubmit={go} className="mt-6 grid max-w-xl gap-3">
      <label htmlFor="repo" className="font-semibold">GitHub link</label>
      <input id="repo" name="repo" type="url" placeholder="https://github.com/you/project" className={f} required />
      <label htmlFor="live" className="font-semibold">Live link (if the level asks for one)</label>
      <input id="live" name="live" type="url" placeholder="https://your-project.vercel.app" className={f} />
      <label htmlFor="note" className="font-semibold">Note for your instructor (optional)</label>
      <input id="note" name="note" className={f} />
      {msg && <p role="alert" className="text-brick">{msg}</p>}
      <button className="rounded bg-leaf p-2 font-semibold text-white">Send to instructor</button>
    </form>
  );
}

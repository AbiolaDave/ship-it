"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
type Item = { id: string; student: string; level: string; code: string };
export default function ReviewList({ items }: { items: Item[] }) {
  const router = useRouter(); const [note, setNote] = useState<Record<string, string>>({});
  async function decide(id: string, status: "passed" | "failed") {
    await fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status, feedback: note[id] }) });
    router.refresh();
  }
  if (!items.length) return <p className="mt-6">No submissions waiting. Check back later.</p>;
  return (
    <ul className="mt-6 grid gap-5">
      {items.map((i) => (
        <li key={i.id} className="rounded border-2 border-ink/20 bg-white p-4">
          <p className="font-semibold">{i.student} — {i.level}</p>
          <pre className="my-3 max-h-72 overflow-auto rounded bg-sand p-3 text-sm whitespace-pre-wrap">{i.code.split(/(https?:\/\/\S+)/).map((p, k) => /^https?:/.test(p) ? <a key={k} href={p} target="_blank" rel="noopener noreferrer" className="underline">{p}</a> : p)}</pre>
          <input placeholder="Feedback for the student" className="w-full rounded border-2 border-ink/30 p-2" onChange={(e) => setNote({ ...note, [i.id]: e.target.value })} />
          <div className="mt-3 flex gap-3">
            <button onClick={() => decide(i.id, "passed")} className="rounded bg-leaf px-4 py-2 font-semibold text-white">Pass</button>
            <button onClick={() => decide(i.id, "failed")} className="rounded bg-brick px-4 py-2 font-semibold text-white">Fail</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

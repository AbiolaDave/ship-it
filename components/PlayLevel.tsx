"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
type T = { desc: string; test: string };
const post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export default function PlayLevel({ levelId, kind, starter, tests, hints: first, hintTotal }: { levelId: string; kind: "html" | "js"; starter: string; tests: T[]; hints: string[]; hintTotal: number }) {
  const [code, setCode] = useState(starter);
  const [res, setRes] = useState<boolean[] | null>(null);
  const [srcDoc, setSrcDoc] = useState("");
  const [run, setRun] = useState(0);
  const [hints, setHints] = useState(first);
  const [msg, setMsg] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);
  const clip = useRef("");
  const flag = () => post("/api/attempt", { levelId, flag: true });
  const router = useRouter();

  async function finish(r: boolean[]) {
    setRes(r);
    post("/api/attempt", { levelId, passed: r.every(Boolean) });
    if (!r.every(Boolean)) return;
    const x = await post("/api/pass", { levelId, code, results: r });
    const d = await x.json();
    if (!x.ok) return setMsg(d.error);
    setMsg(`Client paid! +${d.coins} coins${d.zone ? " (includes your in-the-zone bonus)" : ""}.`);
    setTimeout(() => router.refresh(), 1200);
  }
  function onLoad() {
    const doc = frame.current?.contentDocument; if (!doc || !run) return;
    const cs = (e: Element) => doc.defaultView!.getComputedStyle(e);
    finish(tests.map((t) => { try { return !!new Function("doc", "cs", `return (${t.test})`)(doc, cs); } catch { return false; } }));
  }
  function runJs() {
    const list = tests.map((t) => `(async()=>!!(${t.test}))().catch(()=>false)`).join(",");
    const w = new Worker(URL.createObjectURL(new Blob([`${code}\n;Promise.all([${list}]).then((__r)=>postMessage(__r));`], { type: "text/javascript" })));
    const fail = (m: string) => { post("/api/attempt", { levelId, passed: false }); w.terminate(); setMsg(m); setRes(tests.map(() => false)); };
    const timer = setTimeout(() => fail("Your code took too long. Check for an infinite loop."), 3000);
    w.onmessage = (e) => { clearTimeout(timer); w.terminate(); finish(e.data); };
    w.onerror = (e) => { clearTimeout(timer); fail("Error in your code: " + e.message); };
  }
  function go() { setMsg(""); if (kind === "html") { setSrcDoc(code); setRun((n) => n + 1); } else runJs(); }
  async function hint() {
    const d = await (await post("/api/hint", { levelId, n: hints.length })).json();
    if (d.hint) { setHints([...hints, d.hint]); setMsg(""); } else setMsg(d.error);
  }
  function tab(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const t = e.currentTarget, s = t.selectionStart;
    setCode(code.slice(0, s) + "  " + code.slice(t.selectionEnd));
    requestAnimationFrame(() => (t.selectionStart = t.selectionEnd = s + 2));
  }
  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <div className="grid content-start gap-3">
        <label htmlFor="ed" className="font-semibold">Your code</label>
        <textarea id="ed" value={code}
          onChange={(e) => { if (e.target.value.length - code.length > 30) flag(); setCode(e.target.value); }}
          onCopy={(e) => { clip.current = code.slice(e.currentTarget.selectionStart, e.currentTarget.selectionEnd); }}
          onCut={(e) => { clip.current = code.slice(e.currentTarget.selectionStart, e.currentTarget.selectionEnd); }}
          onPaste={(e) => { const t = e.clipboardData.getData("text"); if (!t || t !== clip.current) { e.preventDefault(); flag(); setMsg("Paste is switched off in the editor. Type it yourself, that is how it sticks. You can still copy and paste your own code inside the editor."); } }}
          onDrop={(e) => e.preventDefault()} onKeyDown={tab} spellCheck={false} rows={16} className="rounded border-2 border-ink bg-white p-2 font-mono text-sm" />
        <div className="flex flex-wrap gap-3">
          <button onClick={go} className="rounded bg-ink px-4 py-2 font-semibold text-white">Run and check</button>
          {hints.length < hintTotal && <button onClick={hint} className="rounded border-2 border-ink px-4 py-2 font-semibold">Get a hint (5 coins)</button>}
        </div>
        {msg && <p role="status" className="rounded bg-gold/30 p-3 font-semibold">{msg}</p>}
        {hints.map((h, i) => <p key={i} className="rounded bg-white p-3">Hint {i + 1}: {h}</p>)}
      </div>
      <div className="grid content-start gap-3">
        <h2 className="font-semibold">The client needs</h2>
        <ul className="grid select-none gap-1">{tests.map((t, i) => <li key={i} className={res ? (res[i] ? "text-leaf" : "text-brick") : ""}>{res ? (res[i] ? "✓ " : "✗ ") : "• "}{t.desc}</li>)}</ul>
        {kind === "html" && srcDoc && <iframe key={run} ref={frame} srcDoc={srcDoc} onLoad={onLoad} sandbox="allow-same-origin" title="Preview of your page" className="h-80 w-full rounded border-2 border-ink bg-white" />}
      </div>
    </div>
  );
}

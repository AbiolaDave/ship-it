"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function BuyButton({ url, body, label, disabled }: { url: string; body: object; label: string; disabled?: boolean }) {
  const [msg, setMsg] = useState(""); const router = useRouter();
  async function go() {
    const x = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await x.json();
    if (!x.ok) setMsg(d.error); else { setMsg(""); router.refresh(); }
  }
  return (
    <div>
      <button disabled={disabled} onClick={go} className="rounded bg-ink px-3 py-1.5 font-semibold text-white disabled:opacity-40">{label}</button>
      {msg && <p role="alert" className="mt-1 text-sm text-brick">{msg}</p>}
    </div>
  );
}

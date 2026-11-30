"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [err, setErr] = useState("");
  const router = useRouter();
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) });
    const d = await res.json();
    if (!res.ok) return setErr(d.error);
    router.push(d.role === "instructor" ? "/instructor" : "/map"); router.refresh();
  }
  const f = "w-full rounded border-2 border-ink/30 bg-white p-2";
  return (
    <form onSubmit={go} className="mt-6 grid gap-3">
      {mode === "register" && <input name="name" placeholder="Your name" className={f} required />}
      <input name="email" type="email" placeholder="Email" className={f} required />
      <input name="password" type="password" placeholder="Password" className={f} required />
      {err && <p role="alert" className="text-brick">{err}</p>}
      <button className="rounded bg-ink p-2 font-semibold text-white">{mode === "login" ? "Log in" : "Create account"}</button>
      <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-sm underline">
        {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}
      </button>
    </form>
  );
}

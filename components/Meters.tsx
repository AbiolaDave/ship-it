"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

function Bar({ label, value }: { label: string; value: number }) {
  const v = Math.round(value), c = v < 15 ? "bg-brick" : v < 40 ? "bg-gold" : "bg-leaf";
  return (
    <div>
      <div className="flex justify-between text-sm font-semibold"><span>{label}</span><span>{v}%</span></div>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full ${c} transition-all`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
export default function Meters({ energy, battery, power, gen }: { energy: number; battery: number; power: boolean; gen: boolean }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => router.refresh(), 60000);
    return () => window.clearInterval(timer);
  }, [router]);

  return (
    <div className="grid gap-4 rounded-2xl bg-white p-4 sm:grid-cols-3">
      <Bar label="Your energy" value={energy} />
      <Bar label="Laptop battery" value={battery} />
      <div className="flex items-center gap-3 text-sm font-semibold">
        <span aria-hidden className={`inline-block h-5 w-5 rounded-full ${power ? "bg-gold shadow-[0_0_14px_#f2a900]" : "bg-ink/30"}`} />
        {power ? (gen ? "Generator running" : "NEPA is on, laptop charging") : "NEPA took light"}
      </div>
    </div>
  );
}

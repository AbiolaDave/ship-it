"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import BuyButton from "./BuyButton";
export default function Recovery({ lowEnergy, lowBattery, power, wait, coins }: { lowEnergy: boolean; lowBattery: boolean; power: boolean; wait: number; coins: number }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), 20000); return () => clearInterval(t); }, [router]);
  const buy = (id: string, label: string, cost: number) => <BuyButton key={id} url="/api/meters/buy" body={{ id }} label={`${label} (${cost} coins)`} disabled={coins < cost} />;
  return (
    <div className="mt-6 rounded-2xl border-2 border-gold bg-gold/15 p-5">
      <h2 className="text-xl font-extrabold">Take a short break</h2>
      <p className="mt-2">{lowEnergy && lowBattery ? "You are tired and your laptop is flat." : lowEnergy ? "You are running on empty." : "Your laptop battery is flat."} You can start this level in about {wait} minute{wait > 1 ? "s" : ""}. This page checks again by itself. You can read the brief above, or speed things up:</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {lowEnergy && [buy("snack", "Buy a snack", 5), buy("drink", "Cold drink", 8)]}
        {lowBattery && [buy("charge", "Charge laptop", 8), !power && buy("gen", "Rent a generator, 30 min", 15)]}
      </div>
    </div>
  );
}

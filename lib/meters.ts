// Meters are stored as a value plus a timestamp and worked out when needed (no background jobs).
export const CRIT = 15; // below this on energy or battery, a NEW level waits a few minutes
const SLOT = 3 * 60000; // NEPA changes every 3 minutes
const MINUTE = 60000;
const ENERGY_DRAIN = 1;
const FAN_ENERGY_DRAIN = 0.25;
const BATTERY_DRAIN = 0.5;
const BATTERY_CHARGE = 2;
const raw = (id: string, slot: number) => {
  let h = 7; for (const c of id + ":" + slot) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b); h = (h ^ (h >>> 16)) >>> 0; // mix so neighbouring slots differ
  return h % 100 < 35;
};
// Random-looking outages that never last more than one 3-minute slot in a row.
const generatorOn = (owned: string[], genUntil: Date | undefined, at: number) =>
  owned.includes("generator") || (!!genUntil && +genUntil > at);
export const powerOn = (id: string, owned: string[], genUntil: Date | undefined, at: number) => {
  if (generatorOn(owned, genUntil, at)) return true;
  const slot = Math.floor(at / SLOT);
  return !(raw(id, slot) && !raw(id, slot - 1));
};
export function settle(u: any, now = Date.now()) {
  let e: number = u.energy ?? 100, b: number = u.battery ?? 100;
  const owned: string[] = u.owned ?? [], from = u.meterAt ? +u.meterAt : now;
  const mins = Math.max(0, Math.floor((now - from) / MINUTE));
  for (let i = 1; i <= mins; i++) {
    const at = from + i * MINUTE;
    e = Math.max(0, e - (owned.includes("fan") ? FAN_ENERGY_DRAIN : ENERGY_DRAIN));
    if (generatorOn(owned, u.genUntil, at)) b = 100;
    else if (powerOn(String(u._id), owned, u.genUntil, at)) b = Math.min(100, b + BATTERY_CHARGE);
    else b = Math.max(0, b - BATTERY_DRAIN);
  }
  if (generatorOn(owned, u.genUntil, now)) b = 100;
  return { energy: e, battery: b, at: mins > 0 ? from + mins * MINUTE : from };
}
export const runCost = (owned: string[]) => ({
  energy: 3 * (owned.includes("table") ? 0.75 : 1) * (owned.includes("fan") ? 0.5 : 1),
  battery: owned.includes("laptop") ? 1.5 : 4,
});
export function meterView(u: any, now = Date.now()) {
  const st = settle(u, now), owned: string[] = u.owned ?? [];
  return { energy: st.energy, battery: st.battery, power: powerOn(String(u._id), owned, u.genUntil, now), gen: owned.includes("generator") || (!!u.genUntil && +u.genUntil > now) };
}
export const waitMinutes = (m: { energy: number; battery: number; power: boolean }) =>
  Math.max(1, Math.ceil(Math.max((CRIT - m.energy) / 6, (CRIT - m.battery) / 12 + (m.power ? 0 : 3))));

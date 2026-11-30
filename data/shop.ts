export type Item = { id: string; name: string; cost: number; kind: "upgrade" | "title"; note: string };
export const items: Item[] = [
  { id: "table", name: "Work table", cost: 20, kind: "upgrade", note: "Less strain on you with every run." },
  { id: "laptop", name: "Laptop", cost: 50, kind: "upgrade", note: "Battery drains much slower than the old one." },
  { id: "fan", name: "Standing fan", cost: 60, kind: "upgrade", note: "Keeps your energy from draining so fast." },
  { id: "generator", name: "Generator", cost: 90, kind: "upgrade", note: "Light always on, so your laptop always charges." },
  { id: "sign", name: "Studio signboard", cost: 120, kind: "upgrade", note: "Show the street who you are." },
  { id: "t-rookie", name: "Title: Rookie Dev", cost: 15, kind: "title", note: "Shows beside your name." },
  { id: "t-flex", name: "Title: Flexbox Boss", cost: 80, kind: "title", note: "Shows beside your name." },
  { id: "t-bug", name: "Title: Bug Hunter", cost: 150, kind: "title", note: "Shows beside your name." },
];

import { getSession } from "@/lib/auth";
import { Submission } from "@/lib/models";
import { levelStates } from "@/lib/state";
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Log in first." }, { status: 401 });
  const { levelId, code } = await req.json();
  if (!/https?:\/\/\S+\.\S+/.test(String(code ?? ""))) return Response.json({ error: "Add a link to your work (like your GitHub repo)." }, { status: 400 });
  const level = (await levelStates(s.id)).find((l) => l.id === levelId);
  if (!level || level.status === "locked") return Response.json({ error: "This level is locked." }, { status: 403 });
  if (level.status === "passed" || level.status === "pending") return Response.json({ error: "This level is already submitted or passed." }, { status: 409 });
  await Submission.create({ userId: s.id, levelId, code: String(code).slice(0, 20000) });
  return Response.json({ ok: true });
}

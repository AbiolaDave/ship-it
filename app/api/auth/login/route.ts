import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
import { setSession } from "@/lib/auth";
export async function POST(req: Request) {
  const { email, password } = await req.json();
  await db();
  const u: any = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!u || !(await bcrypt.compare(String(password), u.passwordHash))) return Response.json({ error: "Email or password is wrong." }, { status: 401 });
  await setSession(String(u._id), u.role);
  return Response.json({ role: u.role });
}

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { User } from "@/lib/models";
import { setSession } from "@/lib/auth";
export async function POST(req: Request) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password || password.length < 6) return Response.json({ error: "Enter your name, email and a password of at least 6 characters." }, { status: 400 });
  await db();
  const e = String(email).toLowerCase().trim();
  if (await User.findOne({ email: e })) return Response.json({ error: "That email already has an account. Log in instead." }, { status: 409 });
  const role = e === process.env.INSTRUCTOR_EMAIL?.toLowerCase() ? "instructor" : "student";
  const u = await User.create({ name, email: e, passwordHash: await bcrypt.hash(password, 10), role, energy: 100, battery: 100, meterAt: new Date() });
  await setSession(String(u._id), role);
  return Response.json({ role });
}

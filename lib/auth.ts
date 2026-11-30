import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
const key = () => new TextEncoder().encode(process.env.JWT_SECRET!);
export async function setSession(id: string, role: string) {
  const t = await new SignJWT({ id, role }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(key());
  (await cookies()).set("session", t, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 2592000 });
}
export async function getSession() {
  const t = (await cookies()).get("session")?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key())).payload as { id: string; role: string }; } catch { return null; }
}
export async function clearSession() { (await cookies()).delete("session"); }

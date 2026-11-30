import "./globals.css";
import Link from "next/link";
import { Bricolage_Grotesque } from "next/font/google";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";
const bric = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bric" });
export const metadata = { title: "Ship It", description: "Learn web development by taking on client jobs" };
export default async function Root({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  const links = !s ? [] : s.role === "instructor"
    ? [["Review", "/instructor"], ["Stuck", "/instructor/stuck"], ["Rewards", "/instructor/rewards"], ["Board", "/leaderboard"]]
    : [["Map", "/map"], ["Studio", "/studio"], ["Shop", "/shop"], ["Board", "/leaderboard"]];
  return (
    <html lang="en"><body className={bric.variable}>
      <div className="pattern h-2" aria-hidden />
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-sand/80 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 p-3">
          <Link href={s ? links[0][1] : "/"} className="text-xl font-extrabold">Ship It</Link>
          <span className="flex items-center gap-4 text-sm font-semibold">
            {links.map(([t, h]) => <Link key={h} href={h} className="hover:underline">{t}</Link>)}
            {s && <LogoutButton />}
          </span>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-5">{children}</main>
    </body></html>
  );
}

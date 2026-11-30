import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";
import Studio from "@/components/Studio";
export default async function Home() {
  const s = await getSession();
  if (s) redirect(s.role === "instructor" ? "/instructor" : "/map");
  return (
    <div className="grid items-center gap-10 pt-6 lg:grid-cols-2">
      <div>
        <p className="inline-block rounded-full bg-gold px-3 py-1 text-sm font-bold">
          Learn by doing real jobs
        </p>
        <h1 className="mt-4 text-5xl font-extrabold leading-tight lg:text-6xl">
          Build your studio. Ship real code.
        </h1>
        <p className="mt-4 text-lg">
          Take on client jobs, write real code, earn coins and grow from a
          roadside stall to a big agency.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
          {["HTML & CSS", "JavaScript", "React & Node", "Next.js", "DSA"].map(
            (t) => (
              <li
                key={t}
                className="rounded-full border-2 border-ink px-3 py-1"
              >
                {t}
              </li>
            ),
          )}
        </ul>
      </div>
      <div className="grid gap-5">
        <Studio
          owned={["table", "laptop", "fan", "sign"]}
          name="Your"
          stage={0}
        />
        <div className="rounded-2xl bg-white p-5">
          <h2 className="text-xl font-bold">Start your first job</h2>
          <AuthForm />
        </div>
      </div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, input, primary } from "@/components/ui";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try { await post("/api/login", { email: f.get("email"), password: f.get("password") }); router.push("/dashboard"); }
    catch (err) { setError(err.message); }
  }

  return (
    <div className="flex flex-1 lg:grid lg:grid-cols-2">
      <aside className="hero-glow grain hidden flex-col justify-between p-12 text-paper lg:flex">
        <Logo light />
        <div>
          <p className="max-w-md font-serif text-5xl leading-[1.05] tracking-tight">Your diary, already filled in when you open the shop.</p>
          <p className="mt-4 max-w-sm text-paper/65">Today&apos;s list, the week&apos;s calendar and WhatsApp reminders, for salons and clinics.</p>
        </div>
        <p className="text-sm text-paper/45">Portfolio demo · fictional businesses in Ahmedabad</p>
      </aside>
      <main className="mx-auto w-full max-w-sm flex-1 self-center px-5 py-12">
        <div className="lg:hidden"><Logo /></div>
        <h1 className="rise mt-10 font-serif text-4xl tracking-tight lg:mt-0">Owner login</h1>
        <p className="rise mt-2 text-sm text-ink/55" style={{ "--i": 1 }}>Demo accounts: owner@glowsalon.demo or owner@careplus.demo, password demo1234</p>
        <form onSubmit={submit} className="rise mt-6 space-y-3" style={{ "--i": 2 }}>
          <input name="email" type="email" required defaultValue="owner@glowsalon.demo" className={input} aria-label="Email" />
          <input name="password" type="password" required defaultValue="demo1234" className={input} aria-label="Password" />
          {error && <p className="text-sm text-rose" role="alert">{error}</p>}
          <button className={`${primary} w-full`}>Log in</button>
        </form>
        <p className="my-6 flex items-center gap-3 text-sm text-ink/45"><span className="h-px flex-1 bg-line" />or one click<span className="h-px flex-1 bg-line" /></p>
        <div className="rise space-y-3" style={{ "--i": 4 }}>
          <DemoButton className="w-full !bg-[#b9532c] hover:!bg-[#8f3d1f]">Glow Salon demo</DemoButton>
          <DemoButton slug="careplus-physio" className="w-full !bg-[#2c6e67] hover:!bg-[#1d4f4a]">CarePlus Physio demo</DemoButton>
        </div>
      </main>
    </div>
  );
}

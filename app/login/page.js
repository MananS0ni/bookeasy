"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { post } from "@/lib/client";
import { DemoButton, Logo, btn, input } from "@/components/ui";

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
    <main className="mx-auto w-full max-w-sm flex-1 px-5 py-12">
      <Logo />
      <h1 className="mt-10 text-2xl font-semibold">Owner login</h1>
      <p className="mt-1 text-ink/60">Demo accounts: owner@glowsalon.demo or owner@careplus.demo, password demo1234</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input name="email" type="email" required defaultValue="owner@glowsalon.demo" className={input} aria-label="Email" />
        <input name="password" type="password" required defaultValue="demo1234" className={input} aria-label="Password" />
        {error && <p className="text-red-700" role="alert">{error}</p>}
        <button className={`${btn} w-full bg-ink text-white hover:bg-ink/85`}>Log in</button>
      </form>
      <p className="my-6 text-center text-sm text-ink/50">or one click</p>
      <div className="space-y-3">
        <DemoButton className="w-full">Glow Salon demo</DemoButton>
        <DemoButton slug="careplus-physio" className="w-full bg-white !text-sage ring-1 ring-sage hover:!bg-sage-soft">CarePlus Physio demo</DemoButton>
      </div>
    </main>
  );
}

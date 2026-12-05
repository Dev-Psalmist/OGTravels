"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { ArrowLeft, Loader2, Mail, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");

  async function sendLink(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const supabase = createClient();
      if (!supabase) {
        throw new Error("Sign-in is temporarily unavailable because OG Travels is not connected to its authentication service.");
      }
      const {error:authError}=await supabase.auth.signInWithOtp({
        email:email.trim(),
        options:{
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/manage-booking`,
          shouldCreateUser: true,
        }
      });
      if(authError) throw authError;
      setSent(true);
    } catch(e) {
      setError(e instanceof Error?e.message:"We couldn't send your sign-in link. Check your Supabase configuration and try again.");
    } finally {setBusy(false);}
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5ef] px-5 py-12 text-[#1f2b23]">
    <div className="w-full max-w-[470px]">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#6f796f]"><ArrowLeft size={15}/> Back to OG Travels</Link>
      <section className="mt-10 rounded-[26px] border border-[#e5e5dc] bg-white p-7 soft-shadow md:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-[#edf1eb] text-[#244b39]"><Mail size={20}/></span>
        <p className="mt-7 text-[10px] font-semibold uppercase tracking-[.2em] text-[#b65f43]">Welcome back</p>
        <h1 className="mt-2 text-[42px] leading-tight">Sign in to your trips.</h1>
        <p className="mt-3 text-xs leading-6 text-[#747b72]">Enter the email address used for your booking. We’ll send you a secure, one-time sign-in link.</p>
        {sent?<div className="mt-7 rounded-xl bg-[#f1f4ef] p-5"><p className="text-sm font-semibold text-[#244b39]">Check your inbox</p><p className="mt-2 text-xs leading-6 text-[#687267]">A secure sign-in link has been sent if the address can sign in. Open the latest email link to continue to Manage Booking.</p></div>:<form onSubmit={sendLink} className="mt-7">
          <label htmlFor="email" className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#687267]">Email address</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-[#dedfd5] bg-[#fafaf7] px-4 py-3.5 text-sm outline-none focus:border-[#244b39]"/>
          {error&&<p role="alert" className="mt-3 text-xs leading-5 text-[#a34d3d]">{error}</p>}
          <button disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#244b39] px-5 py-3.5 text-xs font-semibold text-white disabled:opacity-60">{busy?<Loader2 size={15} className="animate-spin"/>:<Mail size={15}/>}Email me a sign-in link</button>
        </form>}
        <div className="mt-7 flex gap-2 border-t border-[#eee] pt-5 text-[10px] leading-5 text-[#858b81]"><ShieldCheck size={15} className="mt-0.5 shrink-0"/>Your booking information is only accessible after you sign in.</div>
      </section>
    </div>
  </main>;
}

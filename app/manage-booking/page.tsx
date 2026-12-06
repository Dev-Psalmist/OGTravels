"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, CalendarDays, CheckCircle2, CircleAlert, Loader2, Mail, Search, ShieldCheck, Ticket } from "lucide-react";

type GuestBooking = {
  booking_reference: string;
  traveller_name: string;
  request_type: string;
  trip_summary: { items?: Array<{title:string;subtitle:string;estimateUsd:number}> };
  estimate_usd: number;
  currency: "USD" | "NGN";
  status: string;
  created_at: string;
};

export default function ManageBookingPage() {
  const [reference,setReference]=useState("");
  const [email,setEmail]=useState("");
  const [booking,setBooking]=useState<GuestBooking|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function findBooking(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setBooking(null);
    try {
      if(!supabase) throw new Error("Booking service is not connected yet.");
      const {data,error:invokeError}=await supabase.functions.invoke("guest-bookings",{body:{action:"lookup",reference,email}});
      if(invokeError) throw new Error(invokeError.message);
      if(data?.error) throw new Error(data.error);
      setBooking(data.booking as GuestBooking);
    } catch(err) {setError(err instanceof Error?err.message:"We couldn't find that booking request.");}
    finally {setBusy(false);}
  }
  const amount=booking?(booking.currency==="NGN"
    ?new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(booking.estimate_usd*1600)
    :new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(booking.estimate_usd)):"";
  return <main className="min-h-screen bg-[#f7f7f2] px-5 py-8 text-[#1e3027] md:px-10"><div className="mx-auto max-w-[850px]"><Link href="/" className="inline-flex items-center gap-2 text-xs text-[#758074]"><ArrowLeft size={15}/> Back to OG Travels</Link><div className="mt-12 max-w-[650px]"><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.22em] text-[#b46b4e]">Your journey, in one place</p><h1 className="text-[48px] leading-[1.03] md:text-[64px]" style={{fontFamily:"Georgia,serif"}}>Track your request.</h1><p className="mt-4 text-sm leading-7 text-[#758074]">You don't need an account. Enter the booking reference from your request confirmation and the same email address you used when submitting it.</p></div><section className="mt-10 rounded-[24px] border border-[#e4e6dd] bg-white p-6 shadow-[0_18px_60px_rgba(29,48,35,.08)] md:p-9"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf2ec] text-[#214b39]"><Ticket size={19}/></span><div><h2 className="text-[24px]" style={{fontFamily:"Georgia,serif"}}>Find your booking request</h2><p className="mt-1 text-[10px] text-[#899087]">Reference + email verification</p></div></div><form onSubmit={findBooking} className="mt-7 space-y-3"><label className="block text-[10px] font-semibold uppercase tracking-wider text-[#687267]">Booking reference<input required value={reference} onChange={e=>setReference(e.target.value.toUpperCase())} placeholder="OG-XXXXXXXXXX" className="mt-2 w-full rounded-xl border border-[#dfe2d9] bg-[#fafbf8] px-4 py-3.5 text-sm outline-none focus:border-[#214b39]"/></label><label className="block text-[10px] font-semibold uppercase tracking-wider text-[#687267]">Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[#dfe2d9] bg-[#fafbf8] px-4 py-3.5 text-sm outline-none focus:border-[#214b39]"/></label><button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#214b39] px-6 py-3.5 text-xs font-semibold text-white disabled:opacity-60">{busy?<Loader2 size={15} className="animate-spin"/>:<Search size={15}/>}Find request</button></form>{error&&<p role="alert" className="mt-5 flex gap-2 text-xs leading-5 text-[#a34b3e]"><CircleAlert size={16} className="shrink-0"/>{error}</p>}</section>{booking&&<section className="mt-6 rounded-[24px] border border-[#e4e6dd] bg-white p-6 md:p-9"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] uppercase tracking-widest text-[#899087]">Request reference</p><p className="mt-1 font-mono text-xl font-semibold">{booking.booking_reference}</p></div><span className="rounded-full bg-[#edf2ec] px-3 py-2 text-[10px] font-semibold capitalize text-[#315f43]">{booking.status.replaceAll("_"," ")}</span></div><div className="mt-6 grid gap-4 border-y border-[#eee] py-5 sm:grid-cols-2"><div className="flex items-center gap-3"><CalendarDays size={18} className="text-[#758174]"/><div><p className="text-[9px] uppercase tracking-wider text-[#899087]">Request date</p><p className="mt-1 text-xs">{new Date(booking.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</p></div></div><div><p className="text-[9px] uppercase tracking-wider text-[#899087]">Estimated total</p><p className="mt-1 text-sm font-semibold">{amount}</p></div></div><h3 className="mb-3 text-[18px]" style={{fontFamily:"Georgia,serif"}}>Your selected items</h3><div className="space-y-2">{(booking.trip_summary.items??[]).map((item,i)=><div key={i} className="rounded-xl bg-[#f6f7f2] p-3"><p className="text-[12px] font-semibold">{item.title}</p><p className="mt-1 text-[10px] text-[#7b8379]">{item.subtitle}</p></div>)}</div><div className="mt-5 flex gap-3 rounded-xl bg-[#fff8ec] p-4"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#92734c]"/><p className="text-[10px] leading-5 text-[#806e55]">This is a reservation request, not a confirmed ticket, hotel reservation or payment receipt. OG Travels must confirm supplier availability and final pricing with you.</p></div><a href={`mailto:hello@ogtravels.com?subject=${encodeURIComponent("Booking request "+booking.booking_reference)}`} className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#dfe2d9] px-5 py-3 text-[11px] font-semibold text-[#214b39]">Contact OG Travels <Mail size={14}/></a></section>}<div className="mt-8 text-center text-[11px] text-[#899087]">Want to save future trips? <Link href="/login" className="font-semibold text-[#214b39]">Create an account or sign in</Link> — completely optional.</div></div></main>;
}

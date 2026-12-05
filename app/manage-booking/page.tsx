"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { ArrowLeft, CalendarDays, CheckCircle2, CircleAlert, Loader2, LockKeyhole, Mail, Plane, Search, ShieldCheck, Ticket, XCircle } from "lucide-react";

type Booking = {
  id: string;
  booking_reference: string;
  status: "draft" | "pending" | "confirmed" | "cancelled" | "failed";
  currency: "USD" | "NGN";
  total_usd: number;
  total_ngn: number;
  created_at: string;
  traveller_details: Record<string, unknown> | null;
};

const statusStyle: Record<Booking["status"], string> = {
  draft: "bg-stone-100 text-stone-700",
  pending: "bg-amber-50 text-amber-800",
  confirmed: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-rose-50 text-rose-800",
  failed: "bg-rose-50 text-rose-800",
};

export default function ManageBookingPage() {
  const [reference, setReference] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function findBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setBooking(null);
    setNeedsLogin(false);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError("Booking lookup is temporarily unavailable because OG Travels is not connected to its database.");
        return;
      }
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setNeedsLogin(true);
        return;
      }
      const cleanReference = reference.trim().toUpperCase();
      if (!cleanReference) {
        setError("Enter your booking reference to continue.");
        return;
      }
      const { data, error: queryError } = await supabase
        .from("bookings")
        .select("id, booking_reference, status, currency, total_usd, total_ngn, created_at, traveller_details")
        .eq("booking_reference", cleanReference)
        .eq("user_id", user.id)
        .maybeSingle();
      if (queryError) throw queryError;
      if (!data) {
        setError("We couldn't find a booking with that reference in your signed-in account. Check the reference and try again.");
        return;
      }
      setBooking(data as Booking);
    } catch {
      setError("Booking lookup is not available right now. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  const amount = booking
    ? booking.currency === "NGN"
      ? new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(booking.total_ngn)
      : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(booking.total_usd)
    : "";

  return (
    <main className="min-h-screen bg-[#f6f5ef] px-5 py-8 text-[#1f2b23] md:px-10">
      <div className="mx-auto max-w-[900px]">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#6f796f] hover:text-[#244b39]"><ArrowLeft size={15}/> Back to OG Travels</Link>
        <div className="mt-12 max-w-[650px]">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.22em] text-[#b65f43]">Your journey, in one place</p>
          <h1 className="text-[46px] leading-[1.03] md:text-[64px]">Manage your booking.</h1>
          <p className="mt-4 text-sm leading-7 text-[#747b72]">Look up a trip to review its booking status, reference and payment summary. For privacy, booking details are available only after signing in to the account used to make the booking.</p>
        </div>

        <section className="mt-10 rounded-[24px] border border-[#e5e5dc] bg-white p-6 soft-shadow md:p-9">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-[#edf1eb] text-[#244b39]"><Ticket size={19}/></span><div><h2 className="text-[25px]">Find a booking</h2><p className="mt-1 text-[10px] text-[#8a9087]">Use the OG Travels reference in your confirmation.</p></div></div>
          <form onSubmit={findBooking} className="mt-7">
            <label htmlFor="booking-reference" className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-[#687267]">Booking reference</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id="booking-reference" value={reference} onChange={e=>setReference(e.target.value.toUpperCase())} placeholder="e.g. OG-A1B2C3D4E5" autoCapitalize="characters" className="min-w-0 flex-1 rounded-xl border border-[#dedfd5] bg-[#fafaf7] px-4 py-3.5 text-sm outline-none focus:border-[#244b39]"/>
              <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#244b39] px-6 py-3.5 text-xs font-semibold text-white disabled:opacity-60">{busy?<Loader2 size={15} className="animate-spin"/>:<Search size={15}/>}Find booking</button>
            </div>
          </form>
          {needsLogin&&<div className="mt-5 flex gap-3 rounded-xl bg-[#f1f3ee] p-4"><LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#244b39]"/><div><p className="text-xs font-semibold">Sign in to continue</p><p className="mt-1 text-[11px] leading-5 text-[#687267]">We only show bookings belonging to your account. Sign in with the email address used when you booked, then return here.</p><Link href="/login?next=/manage-booking" className="mt-3 inline-flex rounded-full bg-[#244b39] px-4 py-2 text-[10px] font-semibold text-white">Go to sign in</Link></div></div>}
          {error&&<p role="alert" className="mt-5 flex items-start gap-2 text-xs leading-5 text-[#a34d3d]"><CircleAlert size={16} className="mt-0.5 shrink-0"/>{error}</p>}
        </section>

        {booking&&<section className="mt-6 rounded-[24px] border border-[#e5e5dc] bg-white p-6 md:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-[10px] uppercase tracking-widest text-[#8a9087]">Booking reference</p><p className="mono mt-1 text-xl font-semibold">{booking.booking_reference}</p></div>
            <span className={"rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize "+statusStyle[booking.status]}>{booking.status}</span>
          </div>
          <div className="mt-7 grid gap-4 border-y border-[#eee] py-6 sm:grid-cols-2">
            <div className="flex items-center gap-3"><CalendarDays className="text-[#758174]" size={18}/><div><p className="text-[9px] uppercase tracking-wider text-[#8a9087]">Created</p><p className="mt-1 text-xs">{new Date(booking.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</p></div></div>
            <div className="flex items-center gap-3"><Plane className="text-[#758174]" size={18}/><div><p className="text-[9px] uppercase tracking-wider text-[#8a9087]">Booking total</p><p className="mono mt-1 text-sm font-semibold">{amount}</p></div></div>
          </div>
          <div className="mt-5 flex gap-3 rounded-xl bg-[#f4f6f1] p-4"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#477454]"/><p className="text-[11px] leading-5 text-[#687267]">Your booking information is protected by account-level access controls. Contact support if you need to request a change or cancellation.</p></div>
          <a href={`mailto:hello@ogtravels.com?subject=${encodeURIComponent("Booking request "+booking.booking_reference)}&body=${encodeURIComponent("Please assist me with booking "+booking.booking_reference+".")}`} className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#dfe0d7] px-5 py-3 text-[11px] font-semibold text-[#244b39]">Request a change or cancellation <Mail size={14}/></a>
        </section>}

        <div className="mt-8 flex items-start gap-3 text-[10px] leading-5 text-[#858b81]"><LockKeyhole size={14} className="mt-0.5 shrink-0"/>OG Travels does not reveal booking records using a reference number alone. You must be signed in to the account that owns the booking.</div>
      </div>
    </main>
  );
}

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const body = await req.json();
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json({ error: "Booking service is not configured yet." }, 503);
    const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

    if (body.action === "lookup") {
      const reference = String(body.reference ?? "").trim().toUpperCase();
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!/^OG-[A-F0-9]{10}$/.test(reference) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: "Enter a valid booking reference and email address." }, 400);
      }
      const { data, error } = await db.from("guest_booking_requests")
        .select("booking_reference, traveller_name, request_type, trip_summary, estimate_usd, currency, status, created_at")
        .eq("booking_reference", reference).eq("email", email).maybeSingle();
      if (error) return json({ error: "We couldn't check that booking right now." }, 500);
      if (!data) return json({ error: "No booking request matched that reference and email." }, 404);
      return json({ booking: data });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const requestType = String(body.requestType ?? "trip");
    const summary = body.summary;
    const estimate = Number(body.estimateUsd ?? 0);
    const currency = body.currency === "NGN" ? "NGN" : "USD";
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        phone.length < 6 || phone.length > 40 || !["flight","stay","trip"].includes(requestType) ||
        !summary || typeof summary !== "object" || Array.isArray(summary) ||
        !Number.isFinite(estimate) || estimate < 0 || estimate > 1000000) {
      return json({ error: "Please check your contact details and trip selection." }, 400);
    }

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await db.from("guest_booking_requests")
      .select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", since);
    if (countError) return json({ error: "Booking service is temporarily unavailable." }, 503);
    if ((count ?? 0) >= 3) return json({ error: "For security, this email can submit up to 3 requests per hour. Please try again later." }, 429);

    const { data, error } = await db.from("guest_booking_requests").insert({
      traveller_name: name, email, phone, request_type: requestType,
      trip_summary: summary, estimate_usd: estimate, currency,
    }).select("booking_reference, status, created_at").single();
    if (error) return json({ error: "We couldn't save your request. Please try again shortly." }, 500);
    return json({ booking: data }, 201);
  } catch {
    return json({ error: "Please send a valid booking request." }, 400);
  }
});

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type CheckResult = { configured: boolean; authenticated: boolean | null; status: number | null };

async function checkDuffel(): Promise<CheckResult> {
  const key = process.env.DUFFEL_ACCESS_TOKEN;
  if (!key) return { configured: false, authenticated: false, status: null };
  try {
    const response = await fetch("https://api.duffel.com/air/airlines?limit=1", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${key}`,
        "Duffel-Version": "v2",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return { configured: true, authenticated: response.ok, status: response.status };
  } catch {
    return { configured: true, authenticated: false, status: 0 };
  }
}

async function checkPaystack(): Promise<CheckResult> {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) return { configured: false, authenticated: false, status: null };
  try {
    const response = await fetch("https://api.paystack.co/bank", {
      method: "GET",
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return { configured: true, authenticated: response.ok, status: response.status };
  } catch {
    return { configured: true, authenticated: false, status: 0 };
  }
}

export async function POST(request: NextRequest) {
  const expected = process.env.OG_TRAVELS_INTEGRATION_CHECK_TOKEN;
  const supplied = request.headers.get("x-og-check-token");
  if (!expected || !supplied || supplied.length !== expected.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ supplied.charCodeAt(i);
  if (diff !== 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [duffel, paystack] = await Promise.all([checkDuffel(), checkPaystack()]);
  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    duffel,
    paystack,
    publicPaystackKeyConfigured: Boolean(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY),
  }, { headers: { "Cache-Control": "no-store" } });
}

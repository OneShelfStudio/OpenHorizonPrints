import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function GET(req: NextRequest) {
  const expected = process.env.ADMIN_PASSCODE;
  const provided = req.headers.get("x-admin-passcode") || "";
  if (!expected || provided !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ orders: [] });
  }

  const stripe = new Stripe(secretKey);
  const sessions = await stripe.checkout.sessions.list({ limit: 50 });

  const orders = sessions.data
    .filter(
      (s) =>
        s.payment_status === "paid" &&
        s.metadata?.site === "openhorizonprints.com"
    )
    .map((s) => ({
      id: s.id,
      shortId: `OHP-${s.id.slice(-8).toUpperCase()}`,
      createdAt: new Date(s.created * 1000).toISOString(),
      customerName:
        s.shipping_details?.name || s.customer_details?.name || "Customer",
      customerEmail: s.customer_details?.email || "",
      amountUsd: ((s.amount_total || 0) / 100).toFixed(2),
      hasPhysical: s.metadata?.has_physical === "true",
      digitalSlugs: s.metadata?.digital_slugs || "",
      status: s.payment_status,
    }));

  return NextResponse.json({ orders });
}

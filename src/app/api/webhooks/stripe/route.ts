import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createPrintifyOrder } from "@/lib/printify";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

async function sendResendOrderEmail(params: {
  to: string;
  customerName: string;
  sessionId: string;
  amountUsd: string;
  hasPhysical: boolean;
  digitalSlugs: string[];
  siteUrl: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !params.to) return;

  const fromEmail =
    process.env.RESEND_FROM_EMAIL ||
    "Open Horizon Prints <support@openhorizonprints.com>";
  const shortId = `OHP-${params.sessionId.slice(-8).toUpperCase()}`;
  const downloadPageUrl = `${params.siteUrl}/success?session_id=${encodeURIComponent(
    params.sessionId
  )}`;

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 28px; background: #FAF7F2; color: #1E293B; border-radius: 16px;">
      <h1 style="margin: 0 0 8px; font-size: 24px; color: #7B4B94;">Thank you for your order!</h1>
      <p style="margin: 0 0 20px; font-family: sans-serif; font-size: 14px; color: #57606F;">
        Hi ${params.customerName || "there"}, your Open Horizon Prints order (${shortId}) is confirmed for <strong>$${params.amountUsd} USD</strong>.
      </p>
      ${
        params.hasPhysical
          ? `<div style="background: #FFFFFF; padding: 16px; border-radius: 12px; border: 1px solid #E7DDD0; margin-bottom: 16px; font-family: sans-serif; font-size: 14px;">
              <strong>US Production &amp; Free Shipping:</strong> Your physical item(s) are queued for US production. Tracking details will follow as soon as your package ships.
            </div>`
          : ""
      }
      ${
        params.digitalSlugs.length > 0
          ? `<div style="background: #FFFFFF; padding: 16px; border-radius: 12px; border: 1px solid #E7DDD0; margin-bottom: 16px; font-family: sans-serif; font-size: 14px;">
              <strong>Instant 300-DPI Digital Downloads:</strong><br/><br/>
              <a href="${downloadPageUrl}" style="display: inline-block; background: #7B4B94; color: #FFFFFF; padding: 10px 20px; border-radius: 999px; text-decoration: none; font-weight: bold;">Download Your Prints</a>
            </div>`
          : ""
      }
      <p style="font-family: sans-serif; font-size: 12px; color: #57606F; margin-top: 24px;">
        Questions? Reply directly to this email (support@openhorizonprints.com).<br/>
        Open Horizon Prints | Owned by Alaina Bedisee | Built by Digital Dads LLC
      </p>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [params.to],
      reply_to: "support@openhorizonprints.com",
      subject: `Open Horizon Prints: Order Confirmed (${shortId})`,
      html,
    }),
  });

  if (!res.ok) {
    console.error("Resend email error:", res.status, await res.text());
  }
}

export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing Stripe webhook configuration" },
      { status: 500 }
    );
  }

  const stripe = new Stripe(secretKey);
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const meta = session.metadata ?? {};
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://www.openhorizonprints.com";
    const customerEmail = session.customer_details?.email || "";
    const customerName =
      session.shipping_details?.name ||
      session.customer_details?.name ||
      "Customer";
    const digitalSlugs = (meta.digital_slugs || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const hasPhysical = meta.has_physical === "true";

    if (hasPhysical && meta.printify_items) {
      try {
        const items = JSON.parse(meta.printify_items) as Array<{
          blueprintId: number;
          printProviderId: number;
          variantId: number;
          quantity: number;
          slug: string;
        }>;
        const shipping = session.shipping_details;
        const [firstName, ...rest] = customerName.trim().split(" ");
        const lastName = rest.join(" ") || "Customer";

        if (shipping?.address) {
          const livePhotos = await fetchLivePhotos(true);
          await createPrintifyOrder({
            externalId: session.id,
            label: `OHP-${session.id.slice(-8)}`,
            address: {
              first_name: firstName,
              last_name: lastName,
              email: customerEmail || "support@openhorizonprints.com",
              phone: session.customer_details?.phone || "",
              country: shipping.address.country || "US",
              region: shipping.address.state || "",
              address1: shipping.address.line1 || "",
              address2: shipping.address.line2 || "",
              city: shipping.address.city || "",
              zip: shipping.address.postal_code || "",
            },
            lineItems: items.map((i) => {
              const p = livePhotos.find((x) => x.slug === i.slug);
              const imgUrl = p?.masterFile?.startsWith("http")
                ? p.masterFile
                : `${siteUrl}/images/skyline/${i.slug}.webp`;
              return {
                blueprintId: i.blueprintId,
                printProviderId: i.printProviderId,
                variantId: i.variantId,
                quantity: i.quantity,
                photoSlug: i.slug,
                imageUrl: imgUrl,
              };
            }),
          });
        }
      } catch (orderErr) {
        console.error("Printify fulfillment error:", orderErr);
      }
    }

    if (customerEmail) {
      try {
        await sendResendOrderEmail({
          to: customerEmail,
          customerName,
          sessionId: session.id,
          amountUsd: ((session.amount_total || 0) / 100).toFixed(2),
          hasPhysical,
          digitalSlugs,
          siteUrl,
        });
      } catch (mailErr) {
        console.error("Resend email dispatch error:", mailErr);
      }
    }
  }

  return NextResponse.json({ received: true });
}

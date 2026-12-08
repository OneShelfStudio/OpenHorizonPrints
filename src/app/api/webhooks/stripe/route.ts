import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createPrintifyOrder } from "@/lib/printify";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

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

    if (meta.has_physical === "true" && meta.printify_items) {
      try {
        const items = JSON.parse(meta.printify_items) as Array<{
          blueprintId: number;
          printProviderId: number;
          variantId: number;
          quantity: number;
          slug: string;
        }>;
        const shipping = session.shipping_details;
        const customerEmail =
          session.customer_details?.email || "customer@openhorizonprints.com";
        const fullName = (
          shipping?.name ||
          session.customer_details?.name ||
          "Open Horizon Customer"
        ).trim();
        const [firstName, ...rest] = fullName.split(" ");
        const lastName = rest.join(" ") || "Customer";

        if (shipping?.address) {
          const siteUrl =
            process.env.NEXT_PUBLIC_SITE_URL || "https://www.openhorizonprints.com";
          const livePhotos = await fetchLivePhotos(true);
          await createPrintifyOrder({
            externalId: session.id,
            label: `OHP-${session.id.slice(-8)}`,
            address: {
              first_name: firstName,
              last_name: lastName,
              email: customerEmail,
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
  }

  return NextResponse.json({ received: true });
}

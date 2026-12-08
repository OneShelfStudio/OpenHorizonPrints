import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import {
  DIGITAL_PRINT_PRICE_CENTS,
  PUZZLE_TIERS,
  getLifestyleProductById,
} from "@/data/catalog";
import { fetchLiveBundles, fetchLivePhotos } from "@/lib/sanityCatalog";

interface CartItemPayload {
  kind: "puzzle" | "digital" | "bundle" | "lifestyle";
  slug?: string;
  tierId?: "252" | "520" | "1014";
  bundleId?: string;
  productId?: string;
  variantId?: string;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "Stripe is not configured on the server." },
        { status: 500 }
      );
    }

    const stripe = new Stripe(secretKey);
    const body = (await req.json()) as { items?: CartItemPayload[] };
    const items = body.items ?? [];

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ||
      req.headers.get("origin") ||
      "http://localhost:3000";

    const [livePhotos, liveBundles] = await Promise.all([
      fetchLivePhotos(false),
      fetchLiveBundles(false),
    ]);
    const findPhoto = (slug: string) => livePhotos.find((p) => p.slug === slug);
    const findBundle = (id: string) => liveBundles.find((b) => b.id === id);

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const printifyItems: Array<{
      blueprintId: number;
      printProviderId: number;
      variantId: number;
      quantity: number;
      slug: string;
    }> = [];
    const digitalSlugs = new Set<string>();
    let hasPhysical = false;

    for (const item of items) {
      const qty = Math.max(1, Math.min(20, Math.floor(item.quantity || 1)));

      if (item.kind === "puzzle" && item.slug && item.tierId) {
        const photo = findPhoto(item.slug);
        const tier = PUZZLE_TIERS.find((t) => t.id === item.tierId);
        if (!photo || !tier) continue;

        hasPhysical = true;
        const variantId =
          photo.orientation === "portrait"
            ? tier.verticalVariantId
            : tier.horizontalVariantId;

        printifyItems.push({
          blueprintId: tier.blueprintId,
          printProviderId: tier.printProviderId,
          variantId,
          quantity: qty,
          slug: photo.slug,
        });

        lineItems.push({
          quantity: qty,
          price_data: {
            currency: "usd",
            unit_amount: tier.priceCents,
            product_data: {
              name: `${photo.title}: ${tier.label} Puzzle`,
              description: `${tier.pieces} pieces (${tier.dimensions}) • Printed in the USA`,
            },
          },
        });
      } else if (item.kind === "lifestyle" && item.productId && item.variantId) {
        const product = getLifestyleProductById(item.productId);
        const variant = product?.variants.find((v) => v.id === item.variantId);
        const photo = findPhoto(item.slug || product?.defaultPhotoSlug || "");
        if (!product || !variant || !photo) continue;

        hasPhysical = true;
        for (const pItem of variant.printifyItems) {
          printifyItems.push({
            blueprintId: pItem.blueprintId,
            printProviderId: pItem.printProviderId,
            variantId: pItem.variantId,
            quantity: qty,
            slug: photo.slug,
          });
        }

        lineItems.push({
          quantity: qty,
          price_data: {
            currency: "usd",
            unit_amount: variant.priceCents,
            product_data: {
              name: product.selectablePhoto
                ? `${photo.title}: ${product.title} (${variant.label})`
                : `${product.title} (${variant.label})`,
              description: product.usFulfillmentNote,
            },
          },
        });
      } else if (item.kind === "digital" && item.slug) {
        const photo = findPhoto(item.slug);
        if (!photo) continue;

        digitalSlugs.add(photo.slug);
        lineItems.push({
          quantity: qty,
          price_data: {
            currency: "usd",
            unit_amount: DIGITAL_PRINT_PRICE_CENTS,
            product_data: {
              name: `${photo.title}: High-Res Digital Print`,
              description: `Instant 300-DPI JPEG download (${photo.dimensions})`,
            },
          },
        });
      } else if (item.kind === "bundle" && item.bundleId) {
        const bundle = findBundle(item.bundleId);
        if (!bundle) continue;

        bundle.photoSlugs.forEach((s) => digitalSlugs.add(s));
        lineItems.push({
          quantity: qty,
          price_data: {
            currency: "usd",
            unit_amount: bundle.priceCents,
            product_data: {
              name: bundle.title,
              description: bundle.subtitle,
            },
          },
        });
      }
    }

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: "No valid items in cart." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: "Open Horizon Prints (openhorizonprints.com) | Owned by Alaina Bedisee",
          footer: "Open Horizon Prints | support@openhorizonprints.com | Built by Digital Dads LLC",
        },
      },
      payment_intent_data: {
        statement_descriptor_suffix: "OPENHORIZON",
      },
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/#catalog`,
      ...(hasPhysical
        ? {
            shipping_address_collection: {
              allowed_countries: ["US", "CA", "GB"],
            },
            phone_number_collection: { enabled: true },
          }
        : {}),
      metadata: {
        site: "openhorizonprints.com",
        owner: "Alaina Bedisee",
        owner_email: "support@openhorizonprints.com",
        built_by: "Digital Dads LLC",
        has_physical: hasPhysical ? "true" : "false",
        digital_slugs: Array.from(digitalSlugs).join(",").slice(0, 490),
        printify_items: JSON.stringify(printifyItems).slice(0, 490),
      },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

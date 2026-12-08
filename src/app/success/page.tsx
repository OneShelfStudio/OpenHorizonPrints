import Link from "next/link";
import Stripe from "stripe";
import { CheckCircle2, Download, Package, ArrowLeft } from "lucide-react";
import { signDownloadToken } from "@/lib/downloads";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id;
  let customerEmail = "";
  let digitalSlugs: string[] = [];
  let hasPhysical = false;
  let verified = false;

  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.payment_status === "paid") {
        verified = true;
        customerEmail = session.customer_details?.email || "";
        hasPhysical = session.metadata?.has_physical === "true";
        const rawSlugs = session.metadata?.digital_slugs || "";
        digitalSlugs = rawSlugs
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } catch {
      verified = false;
    }
  }

  const allPhotos = verified && digitalSlugs.length > 0 ? await fetchLivePhotos(true) : [];
  return (
    <main className="min-h-screen bg-cream horizon-glow px-6 py-16">
      <div className="mx-auto max-w-3xl rounded-3xl border border-sand-deep bg-white/85 p-8 shadow-xl backdrop-blur-md md:p-12">
        <div className="flex items-center gap-3 text-terracotta">
          <CheckCircle2 className="h-8 w-8" />
          <span className="text-sm font-semibold uppercase tracking-widest">
            Order Confirmed
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
          Thank you for supporting Open Horizon Prints
        </h1>

        <p className="mt-3 text-slate-muted">
          {verified
            ? `Your payment is confirmed${customerEmail ? ` for ${customerEmail}` : ""}.`
            : "We received your return from checkout."}
        </p>

        {hasPhysical && (
          <div className="mt-8 rounded-2xl border border-amber-soft bg-sand/60 p-6">
            <div className="flex items-center gap-3 font-semibold text-slate-horizon">
              <Package className="h-5 w-5 text-terracotta" />
              <span>Collector Jigsaw Puzzle Fulfillment</span>
            </div>
            <p className="mt-2 text-sm text-slate-muted">
              Your custom-printed jigsaw puzzle is queued for US production.
              Tracking details will arrive by email as soon as it ships.
            </p>
          </div>
        )}

        {verified && digitalSlugs.length > 0 && sessionId && (
          <div className="mt-8">
            <h2 className="font-serif text-xl font-semibold text-slate-horizon">
              Your Instant 300-DPI Digital Downloads
            </h2>
            <div className="mt-4 grid gap-3">
              {digitalSlugs.map((slug) => {
                const photo = allPhotos.find((p) => p.slug === slug);
                if (!photo) return null;
                const sig = signDownloadToken(slug, sessionId);
                const href = `/api/download?slug=${encodeURIComponent(
                  slug
                )}&session_id=${encodeURIComponent(
                  sessionId
                )}&sig=${encodeURIComponent(sig)}`;

                const allPhotos = verified && digitalSlugs.length > 0 ? await fetchLivePhotos(true) : [];
                  <div
                    key={slug}
                    className="flex items-center justify-between rounded-2xl border border-sand-deep bg-cream p-4"
                  >
                    <div>
                      <p className="font-medium text-slate-horizon">
                        {photo.title}
                      </p>
                      <p className="text-xs text-slate-muted">
                        Full-res JPEG • {photo.dimensions}
                      </p>
                    </div>
                    <a
                      href={href}
                      className="inline-flex items-center gap-2 rounded-full bg-terracotta px-4 py-2 text-sm font-medium text-white transition hover:bg-terracotta-dark"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-10 flex items-center justify-between border-t border-sand-deep pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-terracotta hover:text-terracotta-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Open Horizon Prints
          </Link>
          <span className="text-xs text-slate-muted">
            Questions? Contact support@openhorizonprints.com
          </span>
        </div>
      </div>
    </main>
  );
}

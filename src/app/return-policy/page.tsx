import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Shipping & Return Policy | Open Horizon Prints",
  description:
    "30-day US return policy, free shipping details, and digital download terms for Open Horizon Prints.",
};

export default function ReturnPolicyPage() {
  return (
    <main className="min-h-screen bg-cream px-5 py-14 md:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-sand-deep bg-white p-8 shadow-sm md:p-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7B4B94] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Open Horizon Prints
        </Link>

        <h1 className="mt-5 font-serif text-3xl font-semibold text-slate-horizon md:text-4xl">
          Shipping &amp; Return Policy
        </h1>
        <p className="mt-2 text-xs text-slate-muted">
          Open Horizon Prints | Owned by Alaina Bedisee | Built by Digital Dads LLC
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-muted">
          <section>
            <h2 className="font-serif text-lg font-semibold text-slate-horizon">
              Free US Shipping
            </h2>
            <p className="mt-1.5">
              All physical jigsaw puzzles, 2027 wall calendars, beach towels,
              greeting cards, and puzzle-and-blanket combos include free
              shipping within the United States. Orders are printed in the USA
              and typically arrive within 5 to 12 business days.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-semibold text-slate-horizon">
              30-Day Returns &amp; Exchanges (Physical Products)
            </h2>
            <p className="mt-1.5">
              We accept returns and exchanges on physical products within 30 days
              of delivery for items in new, unused condition. Return shipping is
              free with no restocking fee. If an item arrives damaged or with a
              print defect, email{" "}
              <a
                href="mailto:support@openhorizonprints.com"
                className="text-[#7B4B94] underline"
              >
                support@openhorizonprints.com
              </a>{" "}
              with your order number and a photo for an immediate replacement or
              full refund.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-semibold text-slate-horizon">
              Digital Downloads
            </h2>
            <p className="mt-1.5">
              Single digital prints and digital print bundles are delivered
              immediately upon checkout completion and are final sale once
              downloaded. If you have any trouble accessing your files, contact{" "}
              <a
                href="mailto:support@openhorizonprints.com"
                className="text-[#7B4B94] underline"
              >
                support@openhorizonprints.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-serif text-lg font-semibold text-slate-horizon">
              Mailing &amp; Return Address
            </h2>
            <p className="mt-1.5">
              Open Horizon Prints (Digital Dads LLC)
              <br />
              1321 Upland Dr., PMB 4136
              <br />
              Houston, TX 77043, United States
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

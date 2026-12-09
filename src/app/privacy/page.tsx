import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | Open Horizon Prints",
  description: "Privacy policy for Open Horizon Prints (openhorizonprints.com).",
};

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-muted">
          Open Horizon Prints collects only the contact and shipping information
          necessary to process payments via Stripe, fulfill physical orders in
          the United States, and deliver instant digital print downloads. We do
          not sell or rent customer data. For privacy questions or data
          requests, contact{" "}
          <a
            href="mailto:support@openhorizonprints.com"
            className="text-[#7B4B94] underline"
          >
            support@openhorizonprints.com
          </a>
          .
        </p>
      </div>
    </main>
  );
}

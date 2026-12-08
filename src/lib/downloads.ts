import crypto from "crypto";

function getSecret(): string {
  return (
    process.env.DOWNLOAD_SIGNING_SECRET ||
    process.env.STRIPE_SECRET_KEY ||
    "open-horizon-prints-dev-secret"
  );
}

export function signDownloadToken(slug: string, sessionId: string): string {
  const hmac = crypto.createHmac("sha256", getSecret());
  hmac.update(`${sessionId}:${slug}`);
  return hmac.digest("hex");
}

export function verifyDownloadToken(
  slug: string,
  sessionId: string,
  sig: string
): boolean {
  const expected = signDownloadToken(slug, sessionId);
  if (expected.length !== sig.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

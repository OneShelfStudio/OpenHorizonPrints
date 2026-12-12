import { NextRequest, NextResponse } from "next/server";
import { mutateSanity } from "@/lib/sanityCatalog";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const id = `subscriber-${email.replace(/[^a-z0-9]/g, "-")}`;
    await mutateSanity([
      {
        createOrReplace: {
          _id: id,
          _type: "horizonSubscriber",
          email,
          source: "free-wallpaper",
          subscribedAt: new Date().toISOString(),
        },
      },
    ]);

    const rkey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      "Open Horizon Prints <support@openhorizonprints.com>";

    if (rkey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${rkey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          reply_to: "support@openhorizonprints.com",
          subject: "Your Free Sunset Wallpaper from Open Horizon Prints",
          html: `
            <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAF7F2; color: #1E293B; border-radius: 16px;">
              <h2 style="margin: 0 0 10px; color: #7B4B94;">Here is your free sunset wallpaper</h2>
              <p style="font-family: sans-serif; font-size: 14px; color: #57606F;">
                Thanks for visiting Open Horizon Prints. Save the Crimson Palm Horizon wallpaper below, or browse our full collection of US-printed skyline jigsaw puzzles and digital packs.
              </p>
              <p style="margin: 20px 0;">
                <a href="https://www.openhorizonprints.com/images/skyline/crimson-palm-horizon.webp" style="display: inline-block; background: #7B4B94; color: #FFFFFF; padding: 10px 20px; border-radius: 999px; text-decoration: none; font-family: sans-serif; font-size: 14px; font-weight: bold;">Download Sunset Wallpaper</a>
              </p>
              <p style="font-family: sans-serif; font-size: 12px; color: #57606F;">
                Open Horizon Prints | support@openhorizonprints.com
              </p>
            </div>
          `,
        }),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Subscribe error:", err);
    return NextResponse.json(
      { error: "Unable to save right now. Please try again." },
      { status: 500 }
    );
  }
}

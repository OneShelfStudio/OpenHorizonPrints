import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getPhotoBySlug } from "@/data/catalog";
import { verifyDownloadToken } from "@/lib/downloads";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";
  const sessionId = searchParams.get("session_id") || "";
  const sig = searchParams.get("sig") || "";

  const photo = getPhotoBySlug(slug);
  if (!photo) {
    return NextResponse.json({ error: "Print not found" }, { status: 404 });
  }

  if (!sessionId || !sig || !verifyDownloadToken(slug, sessionId, sig)) {
    return NextResponse.json(
      { error: "Invalid or expired download token" },
      { status: 403 }
    );
  }

  const filePath = path.join(
    process.cwd(),
    "assets",
    "skyline",
    photo.masterFile
  );

  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: "Master print file unavailable" },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `attachment; filename="OpenHorizonPrints-${photo.slug}.jpg"`,
      "Cache-Control": "private, no-store",
    },
  });
}

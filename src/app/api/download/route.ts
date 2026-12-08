import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { verifyDownloadToken } from "@/lib/downloads";
import { fetchLivePhotos } from "@/lib/sanityCatalog";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "";
  const sessionId = searchParams.get("session_id") || "";
  const sig = searchParams.get("sig") || "";

  if (!sessionId || !sig || !verifyDownloadToken(slug, sessionId, sig)) {
    return NextResponse.json(
      { error: "Invalid or expired download token" },
      { status: 403 }
    );
  }

  const photos = await fetchLivePhotos(true);
  const photo = photos.find((p) => p.slug === slug);
  if (!photo) {
    return NextResponse.json({ error: "Print not found" }, { status: 404 });
  }

  // Newly uploaded /admin photos live on Sanity CDN
  if (photo.masterFile.startsWith("http")) {
    const cdnRes = await fetch(photo.masterFile);
    if (!cdnRes.ok) {
      return NextResponse.json(
        { error: "Master print file unavailable" },
        { status: 404 }
      );
    }
    const arrayBuf = await cdnRes.arrayBuffer();
    return new NextResponse(arrayBuf, {
      status: 200,
      headers: {
        "Content-Type": cdnRes.headers.get("content-type") || "image/jpeg",
        "Content-Disposition": `attachment; filename="OpenHorizonPrints-${photo.slug}.jpg"`,
        "Cache-Control": "private, no-store",
      },
    });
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

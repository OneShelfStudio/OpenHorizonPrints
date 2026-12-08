import { NextRequest, NextResponse } from "next/server";
import {
  fetchLivePhotos,
  mutateSanity,
  normalizeMood,
  normalizeOrientation,
  uploadImageToSanity,
} from "@/lib/sanityCatalog";

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected) return false;
  const provided = req.headers.get("x-admin-passcode") || "";
  return provided === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const photos = await fetchLivePhotos(true);
  return NextResponse.json({ photos });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const title = String(form.get("title") || "").trim();
    const subtitle = String(form.get("subtitle") || "").trim();
    const location = String(form.get("location") || "").trim();
    const mood = normalizeMood(String(form.get("mood") || "Golden Hour"));
    const orientation = normalizeOrientation(
      String(form.get("orientation") || "landscape")
    );
    const dimensions = String(form.get("dimensions") || "4000 x 3000 px").trim();
    const file = form.get("file") as File | null;

    if (!title || !location || !file) {
      return NextResponse.json(
        { error: "Title, location, and image file are required." },
        { status: 400 }
      );
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const buffer = Buffer.from(await file.arrayBuffer());
    const imageUrl = await uploadImageToSanity(
      buffer,
      file.name || `${slug}.jpg`,
      file.type || "image/jpeg"
    );

    const doc = {
      _id: `skyline-${slug}-${Date.now()}`,
      _type: "skylinePhoto",
      slug,
      title,
      subtitle: subtitle || `${title} photographed in ${location}`,
      location,
      mood,
      orientation,
      image: imageUrl,
      masterFile: imageUrl,
      dimensions,
      palette: ["#7B4B94", "#D46A92", "#1E293B"],
      featured: false,
      active: true,
      orderRank: 1,
    };

    await mutateSanity([{ createOrReplace: doc }]);
    return NextResponse.json({ photo: doc });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to add photo";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      _id?: string;
      title?: string;
      subtitle?: string;
      location?: string;
      mood?: string;
      active?: boolean;
    };

    if (!body._id) {
      return NextResponse.json({ error: "Missing _id" }, { status: 400 });
    }

    const setFields: Record<string, unknown> = {};
    if (typeof body.title === "string") setFields.title = body.title.trim();
    if (typeof body.subtitle === "string")
      setFields.subtitle = body.subtitle.trim();
    if (typeof body.location === "string")
      setFields.location = body.location.trim();
    if (typeof body.mood === "string") setFields.mood = normalizeMood(body.mood);
    if (typeof body.active === "boolean") setFields.active = body.active;

    await mutateSanity([
      {
        patch: {
          id: body._id,
          set: setFields,
        },
      },
    ]);

    return NextResponse.json({ updated: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update photo";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await mutateSanity([{ delete: { id } }]);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to delete photo";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

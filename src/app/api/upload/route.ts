import fs from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";

const MAX_BYTES = 6 * 1024 * 1024; // 6 MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const session = await getCurrentUserSession();
  if (!session.canAdd) {
    return NextResponse.json(
      { error: "Please sign in to upload recipe photos." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const slugRaw = formData.get("slug");
    const slug =
      typeof slugRaw === "string"
        ? slugRaw.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "recipe"
        : "recipe";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type.toLowerCase()];
    if (!ext) {
      return NextResponse.json(
        { error: "Please upload a JPG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 6 MB or smaller." },
        { status: 400 }
      );
    }

    const filename = `${slug}-${Date.now()}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`cookbook/photos/${filename}`, file, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json({ url: blob.url });
    }

    // Local development fallback
    const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadDir, filename), buf);
    return NextResponse.json({ url: `/images/uploads/${filename}` });
  } catch (err) {
    console.error("Failed to upload photo:", err);
    return NextResponse.json(
      { error: "Failed to upload photo." },
      { status: 500 }
    );
  }
}

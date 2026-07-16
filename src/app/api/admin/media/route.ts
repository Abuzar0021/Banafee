import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

const UPLOADS = "content/uploads";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function GET() {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const files = await getStorage().list(UPLOADS);
  return NextResponse.json({
    files: files.map((f) => ({ name: f.name, url: `/media/${f.name}` })),
  });
}

export async function POST(req: NextRequest) {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (file.size > MAX_BYTES)
    return NextResponse.json({ error: "File too large (max 5 MB)" }, { status: 413 });
  const ext = ALLOWED[file.type];
  if (!ext)
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP, GIF or AVIF images are allowed" },
      { status: 415 }
    );

  const base = (file.name.replace(/\.[^.]*$/, "") || "image")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "image";
  const name = `${Date.now()}-${base}.${ext}`;
  const buf = Buffer.from(await file.arrayBuffer());

  try {
    await getStorage().write(`${UPLOADS}/${name}`, buf, `media: upload ${name}`);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true, name, url: `/media/${name}` });
}

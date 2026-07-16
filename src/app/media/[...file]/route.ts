import { NextRequest, NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  avif: "image/avif",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ file: string[] }> }
) {
  const { file } = await params;
  const name = file.join("/");
  if (!/^[\w][\w.-]*$/.test(name) || name.includes("..")) {
    return new NextResponse("Bad request", { status: 400 });
  }
  const ext = name.split(".").pop()?.toLowerCase() || "";
  const mime = MIME[ext];
  if (!mime) return new NextResponse("Unsupported type", { status: 415 });

  const data = await getStorage().read(`content/uploads/${name}`);
  if (!data) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

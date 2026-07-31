import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { getSiteContent, saveSiteContent, type Locale } from "@/lib/site-content";
import type { Dict } from "@/lib/i18n";

export async function GET() {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getSiteContent());
}

export async function PUT(req: NextRequest) {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { locale?: string; data?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.locale !== "en" && body.locale !== "ms")
    return NextResponse.json({ error: "locale must be \"en\" or \"ms\"" }, { status: 400 });
  if (!body.data || typeof body.data !== "object")
    return NextResponse.json({ error: "data is required" }, { status: 400 });

  try {
    // The real validation is the structural guard inside saveSiteContent —
    // this cast just satisfies the compiler for an untyped request body.
    await saveSiteContent(body.locale as Locale, body.data as Dict);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Save failed" },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}

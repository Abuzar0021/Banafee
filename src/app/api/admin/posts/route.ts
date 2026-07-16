import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/auth";
import { getAllPosts, savePost, SLUG_RE } from "@/lib/posts";

export async function GET() {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ posts: await getAllPosts() });
}

export async function POST(req: NextRequest) {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const slug = String(body.slug ?? "").trim();
  const title = String(body.title ?? "").trim();
  const date = String(body.date ?? "").trim();
  const excerpt = String(body.excerpt ?? "").trim();
  const cover = String(body.cover ?? "").trim();
  const content = String(body.content ?? "");
  const tags = Array.isArray(body.tags)
    ? body.tags.map(String).filter(Boolean)
    : undefined;

  if (!SLUG_RE.test(slug))
    return NextResponse.json(
      { error: "Slug must be lowercase letters, numbers and hyphens" },
      { status: 400 }
    );
  if (!title)
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date))
    return NextResponse.json({ error: "Date must be YYYY-MM-DD" }, { status: 400 });
  if (cover && !cover.startsWith("/"))
    return NextResponse.json(
      { error: "Cover must be a site-relative path" },
      { status: 400 }
    );

  try {
    await savePost({ slug, title, date, excerpt, cover: cover || undefined, tags, content });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Save failed" },
      { status: 500 }
    );
  }
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}

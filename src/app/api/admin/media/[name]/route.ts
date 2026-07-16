import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { getStorage } from "@/lib/storage";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  if (!(await verifySession()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name } = await params;
  if (!/^[\w][\w.-]*$/.test(name) || name.includes(".."))
    return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  try {
    await getStorage().remove(`content/uploads/${name}`, `media: delete ${name}`);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}

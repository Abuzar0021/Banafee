import { NextResponse } from "next/server";
import { adminConfigured, verifySession } from "@/lib/auth";

export async function GET() {
  return NextResponse.json({
    configured: adminConfigured(),
    authed: await verifySession(),
  });
}

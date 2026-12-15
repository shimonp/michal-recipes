import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentUserSession();
  return NextResponse.json(session, {
    headers: { "Cache-Control": "no-store" },
  });
}

import { NextResponse } from "next/server";
import {
  createSessionToken,
  isEditUnlocked,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  verifyPasscode,
} from "@/lib/auth";

export async function GET() {
  const unlocked = await isEditUnlocked();
  return NextResponse.json({ unlocked });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { passcode?: string };
    const passcode = typeof body.passcode === "string" ? body.passcode : "";

    if (!verifyPasscode(passcode)) {
      return NextResponse.json(
        { unlocked: false, error: "Incorrect family passcode. Please try again." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ unlocked: true });
    res.cookies.set({ ...sessionCookieOptions(), value: token });
    return res;
  } catch {
    return NextResponse.json(
      { unlocked: false, error: "Invalid request body." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ unlocked: false });
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    path: "/",
    maxAge: 0,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

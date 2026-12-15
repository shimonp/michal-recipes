import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";
import {
  ADMIN_EMAIL,
  isAdminEmail,
  normalizeEmail,
  upsertUserPermission,
} from "@/lib/permissions";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const session = await getCurrentUserSession();
  if (!session.signedIn) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!session.isAdmin) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      canEdit?: boolean;
    };
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const canEdit = body.canEdit !== false;

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (isAdminEmail(email)) {
      return NextResponse.json(
        { error: `${ADMIN_EMAIL} is already the Admin account.` },
        { status: 400 }
      );
    }

    const origin =
      request.headers.get("origin") ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "https://stepanov-recipes.vercel.app");

    let clerkInvitationId: string | undefined;
    let emailSent = false;
    let alreadyRegistered = false;
    let clerkNote = "";

    try {
      const client = await clerkClient();
      const existingUsers = await client.users.getUserList({
        emailAddress: [email],
        limit: 1,
      });

      if (existingUsers.data.length > 0) {
        alreadyRegistered = true;
      } else {
        const invitation = await client.invitations.createInvitation({
          emailAddress: email,
          redirectUrl: `${origin}/sign-up`,
          ignoreExisting: true,
          publicMetadata: { canEdit },
        });
        clerkInvitationId = invitation.id;
        emailSent = true;
      }
    } catch (err) {
      console.error("Clerk invitation API note:", err);
      clerkNote =
        "Permissions were saved! You can also share the sign-up link directly.";
    }

    const record = await upsertUserPermission(email, canEdit, {
      invitedBy: session.email ?? ADMIN_EMAIL,
      clerkInvitationId,
      markInvited: !alreadyRegistered,
    });

    const message = alreadyRegistered
      ? `Updated permissions for ${email} (already registered).`
      : emailSent
      ? `Invitation email sent to ${email}!`
      : clerkNote || `Added ${email} to the cookbook.`;

    return NextResponse.json({
      record,
      emailSent,
      alreadyRegistered,
      message,
    });
  } catch (err) {
    console.error("Invite error:", err);
    return NextResponse.json(
      { error: "Failed to invite user." },
      { status: 500 }
    );
  }
}

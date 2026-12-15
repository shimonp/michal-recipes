import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";
import {
  ADMIN_EMAIL,
  isAdminEmail,
  normalizeEmail,
  readPermissionsStore,
  removeUserPermission,
  upsertUserPermission,
} from "@/lib/permissions";

export interface AdminUserEntry {
  email: string;
  status: "admin" | "active" | "invited";
  canEdit: boolean;
  clerkUserId?: string;
  clerkInvitationId?: string;
  imageUrl?: string;
  joinedAt?: string;
  invitedAt?: string;
}

export async function GET() {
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

  const store = await readPermissionsStore();
  const byEmail = new Map<string, AdminUserEntry>();

  // Always include the Admin entry first
  byEmail.set(ADMIN_EMAIL, {
    email: ADMIN_EMAIL,
    status: "admin",
    canEdit: true,
  });

  // Load saved permission/invite records from Blob
  for (const [emailKey, rec] of Object.entries(store.users)) {
    const email = normalizeEmail(emailKey);
    if (isAdminEmail(email)) continue;
    byEmail.set(email, {
      email,
      status: "invited",
      canEdit: Boolean(rec.canEdit),
      clerkInvitationId: rec.clerkInvitationId,
      invitedAt: rec.invitedAt,
    });
  }

  // Merge live Clerk users and pending invitations
  try {
    const client = await clerkClient();
    const [usersRes, invitesRes] = await Promise.all([
      client.users.getUserList({ limit: 100 }),
      client.invitations.getInvitationList({ status: "pending", limit: 100 }),
    ]);

    for (const inv of invitesRes.data) {
      const email = normalizeEmail(inv.emailAddress);
      if (isAdminEmail(email)) continue;
      const existing = byEmail.get(email);
      byEmail.set(email, {
        email,
        status: existing?.status === "active" ? "active" : "invited",
        canEdit: existing?.canEdit ?? Boolean(inv.publicMetadata?.canEdit),
        clerkInvitationId: inv.id,
        invitedAt:
          existing?.invitedAt ??
          (inv.createdAt ? new Date(inv.createdAt).toISOString() : undefined),
      });
    }

    for (const u of usersRes.data) {
      const rawEmail =
        u.primaryEmailAddress?.emailAddress ??
        u.emailAddresses?.[0]?.emailAddress;
      if (!rawEmail) continue;
      const email = normalizeEmail(rawEmail);
      const existing = byEmail.get(email);
      const admin = isAdminEmail(email);
      byEmail.set(email, {
        email,
        status: admin ? "admin" : "active",
        canEdit: admin ? true : existing?.canEdit ?? false,
        clerkUserId: u.id,
        imageUrl: u.imageUrl,
        joinedAt: u.createdAt ? new Date(u.createdAt).toISOString() : undefined,
        invitedAt: existing?.invitedAt,
      });
    }
  } catch (err) {
    console.error("Failed to fetch Clerk users/invitations:", err);
  }

  const order = { admin: 0, active: 1, invited: 2 };
  const users = Array.from(byEmail.values()).sort((a, b) => {
    if (order[a.status] !== order[b.status]) {
      return order[a.status] - order[b.status];
    }
    return a.email.localeCompare(b.email);
  });

  return NextResponse.json({ users, adminEmail: ADMIN_EMAIL });
}

export async function PATCH(request: Request) {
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
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email address is required." },
        { status: 400 }
      );
    }
    if (isAdminEmail(email)) {
      return NextResponse.json(
        { error: "Admin always has full edit permissions." },
        { status: 400 }
      );
    }

    const record = await upsertUserPermission(email, Boolean(body.canEdit), {
      invitedBy: session.email ?? ADMIN_EMAIL,
    });
    return NextResponse.json({ record });
  } catch (err) {
    console.error("Failed to update user permission:", err);
    return NextResponse.json(
      { error: "Failed to update permission." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const email = normalizeEmail(searchParams.get("email") ?? "");
  const invitationIdParam = searchParams.get("invitationId") ?? undefined;

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }
  if (isAdminEmail(email)) {
    return NextResponse.json(
      { error: "Cannot remove the Admin account." },
      { status: 400 }
    );
  }

  try {
    const { clerkInvitationId } = await removeUserPermission(email);
    const revId = invitationIdParam || clerkInvitationId;
    if (revId) {
      try {
        const client = await clerkClient();
        await client.invitations.revokeInvitation(revId);
      } catch {
        // Invitation may already be accepted or revoked
      }
    }
    return NextResponse.json({ removed: true, email });
  } catch (err) {
    console.error("Failed to remove user permission:", err);
    return NextResponse.json(
      { error: "Failed to remove user." },
      { status: 500 }
    );
  }
}

import { currentUser } from "@clerk/nextjs/server";
import {
  canEmailEdit,
  isAdminEmail,
  normalizeEmail,
} from "@/lib/permissions";

export interface AppUserSession {
  signedIn: boolean;
  userId: string | null;
  /** We use the user's email address as their username across the cookbook. */
  email: string | null;
  imageUrl: string | null;
  isAdmin: boolean;
  canEdit: boolean;
  canAdd: boolean;
}

const ANONYMOUS_SESSION: AppUserSession = {
  signedIn: false,
  userId: null,
  email: null,
  imageUrl: null,
  isAdmin: false,
  canEdit: false,
  canAdd: false,
};

export async function getCurrentUserSession(): Promise<AppUserSession> {
  try {
    const user = await currentUser();
    if (!user) return { ...ANONYMOUS_SESSION };

    const rawEmail =
      user.primaryEmailAddress?.emailAddress ??
      user.emailAddresses?.[0]?.emailAddress ??
      null;
    const email = rawEmail ? normalizeEmail(rawEmail) : null;

    const isAdmin = isAdminEmail(email);
    const canEdit = isAdmin || (await canEmailEdit(email));

    return {
      signedIn: true,
      userId: user.id,
      email,
      imageUrl: user.imageUrl ?? null,
      isAdmin,
      canEdit,
      canAdd: true,
    };
  } catch (err) {
    console.error("Failed to resolve Clerk session:", err);
    return { ...ANONYMOUS_SESSION };
  }
}

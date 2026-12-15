import fs from "node:fs";
import path from "node:path";
import { list, put } from "@vercel/blob";

const PERMISSIONS_BLOB_PATH = "cookbook/permissions.json";
const LOCAL_PERMISSIONS_PATH = path.join(
  process.cwd(),
  ".data",
  "permissions.json"
);

export const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || "shimon.pozin@gmail.com"
)
  .trim()
  .toLowerCase();

export interface UserPermissionRecord {
  email: string;
  canEdit: boolean;
  invitedAt?: string;
  invitedBy?: string;
  clerkInvitationId?: string;
  updatedAt: string;
}

export interface PermissionsStoreData {
  users: Record<string, UserPermissionRecord>;
  updatedAt: string;
}

const EMPTY_PERMISSIONS: PermissionsStoreData = {
  users: {},
  updatedAt: "",
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return normalizeEmail(email) === ADMIN_EMAIL;
}

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function readPermissionsStore(): Promise<PermissionsStoreData> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({
        prefix: PERMISSIONS_BLOB_PATH,
        limit: 5,
      });
      const exact =
        blobs.find((b) => b.pathname === PERMISSIONS_BLOB_PATH) ?? blobs[0];
      if (!exact) return { ...EMPTY_PERMISSIONS };

      const res = await fetch(`${exact.url}?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!res.ok) return { ...EMPTY_PERMISSIONS };
      const parsed = (await res.json()) as Partial<PermissionsStoreData>;
      return {
        users: parsed.users ?? {},
        updatedAt: parsed.updatedAt ?? "",
      };
    } catch (err) {
      console.error("Failed to read Vercel Blob permissions store:", err);
      return { ...EMPTY_PERMISSIONS };
    }
  }

  try {
    if (!fs.existsSync(LOCAL_PERMISSIONS_PATH)) return { ...EMPTY_PERMISSIONS };
    const raw = fs.readFileSync(LOCAL_PERMISSIONS_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<PermissionsStoreData>;
    return {
      users: parsed.users ?? {},
      updatedAt: parsed.updatedAt ?? "",
    };
  } catch {
    return { ...EMPTY_PERMISSIONS };
  }
}

async function writePermissionsStore(
  data: PermissionsStoreData
): Promise<void> {
  const payload: PermissionsStoreData = {
    users: data.users,
    updatedAt: new Date().toISOString(),
  };
  const body = JSON.stringify(payload, null, 2);

  if (hasBlobToken()) {
    await put(PERMISSIONS_BLOB_PATH, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return;
  }

  fs.mkdirSync(path.dirname(LOCAL_PERMISSIONS_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_PERMISSIONS_PATH, body, "utf8");
}

export async function canEmailEdit(
  email: string | null | undefined
): Promise<boolean> {
  if (!email) return false;
  const norm = normalizeEmail(email);
  if (isAdminEmail(norm)) return true;
  const store = await readPermissionsStore();
  return Boolean(store.users[norm]?.canEdit);
}

export async function upsertUserPermission(
  email: string,
  canEdit: boolean,
  meta?: { invitedBy?: string; clerkInvitationId?: string; markInvited?: boolean }
): Promise<UserPermissionRecord> {
  const norm = normalizeEmail(email);
  const store = await readPermissionsStore();
  const existing = store.users[norm];
  const now = new Date().toISOString();

  const record: UserPermissionRecord = {
    email: norm,
    canEdit: isAdminEmail(norm) ? true : canEdit,
    invitedAt: meta?.markInvited ? now : existing?.invitedAt,
    invitedBy: meta?.invitedBy ?? existing?.invitedBy,
    clerkInvitationId: meta?.clerkInvitationId ?? existing?.clerkInvitationId,
    updatedAt: now,
  };

  store.users[norm] = record;
  await writePermissionsStore(store);
  return record;
}

export async function removeUserPermission(email: string): Promise<{
  clerkInvitationId?: string;
}> {
  const norm = normalizeEmail(email);
  if (isAdminEmail(norm)) {
    throw new Error("Cannot remove the Admin account.");
  }
  const store = await readPermissionsStore();
  const existing = store.users[norm];
  delete store.users[norm];
  await writePermissionsStore(store);
  return { clerkInvitationId: existing?.clerkInvitationId };
}

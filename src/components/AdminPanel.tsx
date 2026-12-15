"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Loader2,
  Mail,
  Pencil,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import type { AdminUserEntry } from "@/app/api/admin/users/route";

export function AdminPanel({ adminEmail }: { adminEmail: string }) {
  const [users, setUsers] = useState<AdminUserEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState("");
  const [grantEditOnInvite, setGrantEditOnInvite] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { users: AdminUserEntry[] };
        setUsers(data.users ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || inviting) return;
    setInviting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          canEdit: grantEditOnInvite,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? "Failed to send invitation.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message ?? "Invitation sent!",
        });
        setInviteEmail("");
        await loadUsers();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while sending invitation.",
      });
    } finally {
      setInviting(false);
    }
  };

  const handleToggleEdit = async (entry: AdminUserEntry) => {
    if (entry.status === "admin" || busyEmail) return;
    setBusyEmail(entry.email);
    setFeedback(null);

    const nextCanEdit = !entry.canEdit;
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: entry.email, canEdit: nextCanEdit }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.email === entry.email ? { ...u, canEdit: nextCanEdit } : u
          )
        );
        setFeedback({
          type: "success",
          text: nextCanEdit
            ? `Granted recipe editing to ${entry.email}.`
            : `Revoked recipe editing for ${entry.email} (they can still read and add recipes).`,
        });
      } else {
        const d = (await res.json()) as { error?: string };
        setFeedback({
          type: "error",
          text: d.error ?? "Failed to update permission.",
        });
      }
    } finally {
      setBusyEmail(null);
    }
  };

  const handleRemove = async (entry: AdminUserEntry) => {
    if (entry.status === "admin" || busyEmail) return;
    const msg =
      entry.status === "invited"
        ? `Revoke the pending invitation for ${entry.email}?`
        : `Remove edit permissions for ${entry.email}?`;
    if (!window.confirm(msg)) return;

    setBusyEmail(entry.email);
    setFeedback(null);
    try {
      const qs = new URLSearchParams({ email: entry.email });
      if (entry.clerkInvitationId) {
        qs.set("invitationId", entry.clerkInvitationId);
      }
      const res = await fetch(`/api/admin/users?${qs.toString()}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setFeedback({
          type: "success",
          text:
            entry.status === "invited"
              ? `Revoked invitation for ${entry.email}.`
              : `Removed editor permissions for ${entry.email}.`,
        });
        await loadUsers();
      }
    } finally {
      setBusyEmail(null);
    }
  };

  const handleCopySignupLink = async () => {
    const url = `${window.location.origin}/sign-up`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-navy-800 transition hover:text-navy-950"
        >
          <ArrowLeft className="h-4 w-4 text-saffron-600" />
          <span>Back to Cookbook</span>
        </Link>

        <button
          type="button"
          onClick={handleCopySignupLink}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied Sign-Up Link!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-saffron-600" />
              <span>Copy Sign-Up Link</span>
            </>
          )}
        </button>
      </div>

      {/* Header */}
      <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm">
        <div className="bg-navy-900 px-6 py-7 text-white sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-navy-950/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Console</span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
            Family Members &amp; Editor Permissions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/75">
            Signed in as Admin (<span className="font-semibold text-saffron-400">{adminEmail}</span>).
            Everyone can read recipes without signing in, and any signed-in user
            can add new recipes. Only users granted{" "}
            <span className="font-semibold text-white">Edit Recipes</span>{" "}
            access below can edit existing recipes.
          </p>
        </div>

        {/* Invite Form */}
        <section className="border-b border-cream-200 bg-cream-50/80 px-6 py-6 sm:px-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-navy-950">
            <UserPlus className="h-5 w-5 text-saffron-600" />
            <span>Invite by Email</span>
          </h2>
          <p className="mt-1 text-xs text-navy-700/75">
            Sends an email invitation link to register with Google, Facebook, or
            email, and pre-configures their editing permission.
          </p>

          <form
            onSubmit={handleInvite}
            className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-700/50" />
              <input
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="family.member@gmail.com"
                className="w-full rounded-xl border border-cream-300 bg-white py-2.5 pl-10 pr-4 text-sm text-navy-950 focus:border-navy-900 focus:outline-none"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900">
              <input
                type="checkbox"
                checked={grantEditOnInvite}
                onChange={(e) => setGrantEditOnInvite(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-navy-900"
              />
              <span>Grant Edit Permission</span>
            </label>

            <button
              type="submit"
              disabled={inviting || !inviteEmail.trim()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {inviting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4 text-saffron-400" />
              )}
              <span>{inviting ? "Sending..." : "Send Invite"}</span>
            </button>
          </form>

          {feedback && (
            <div
              className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {feedback.text}
            </div>
          )}
        </section>

        {/* Users & Invites List */}
        <section className="px-6 py-6 sm:px-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-navy-950">
              <Users className="h-5 w-5 text-saffron-600" />
              <span>Users &amp; Invitations ({users.length})</span>
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-navy-700/70">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading cookbook members...
            </div>
          ) : (
            <div className="divide-y divide-cream-200 overflow-hidden rounded-2xl border border-cream-200">
              {users.map((entry) => {
                const isRowBusy = busyEmail === entry.email;
                return (
                  <div
                    key={entry.email}
                    className="flex flex-col gap-3 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-navy-950">
                          {entry.email}
                        </span>
                        {entry.status === "admin" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-[11px] font-bold text-saffron-400">
                            <ShieldCheck className="h-3 w-3" />
                            Admin
                          </span>
                        )}
                        {entry.status === "active" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <UserCheck className="h-3 w-3" />
                            Registered
                          </span>
                        )}
                        {entry.status === "invited" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            <Mail className="h-3 w-3" />
                            Invited (Pending)
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-navy-700/65">
                        {entry.status === "admin"
                          ? "Full access: manage users, add & edit all recipes"
                          : entry.canEdit
                          ? "Can read, add new recipes, and edit existing recipes"
                          : "Can read and add new recipes (cannot edit existing recipes)"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {entry.status === "admin" ? (
                        <span className="rounded-full bg-cream-100 px-3 py-1.5 text-xs font-semibold text-navy-700">
                          Always Editor
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => handleToggleEdit(entry)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              entry.canEdit
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                : "border-cream-300 bg-cream-50 text-navy-800 hover:bg-cream-100"
                            }`}
                          >
                            {isRowBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Pencil className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {entry.canEdit
                                ? "Can Edit: ON"
                                : "Can Edit: OFF"}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => handleRemove(entry)}
                            aria-label={`Remove ${entry.email}`}
                            title={
                              entry.status === "invited"
                                ? "Revoke invitation"
                                : "Remove editor record"
                            }
                            className="cursor-pointer rounded-full p-2 text-navy-700/60 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

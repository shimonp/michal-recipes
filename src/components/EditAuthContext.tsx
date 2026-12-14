"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { KeyRound, Loader2, Lock, X } from "lucide-react";

interface EditAuthContextValue {
  unlocked: boolean;
  checking: boolean;
  openUnlockModal: (onUnlocked?: () => void) => void;
  requireUnlocked: (action: () => void) => void;
  lockEditing: () => Promise<void>;
}

const EditAuthContext = createContext<EditAuthContextValue>({
  unlocked: false,
  checking: true,
  openUnlockModal: () => {},
  requireUnlocked: () => {},
  lockEditing: async () => {},
});

export function useEditAuth() {
  return useContext(EditAuthContext);
}

export function EditAuthProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingActionRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { unlocked?: boolean }) => {
        if (active) {
          setUnlocked(Boolean(d.unlocked));
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (modalOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [modalOpen]);

  const openUnlockModal = useCallback((onUnlocked?: () => void) => {
    pendingActionRef.current = onUnlocked ?? null;
    setPasscode("");
    setError(null);
    setModalOpen(true);
  }, []);

  const requireUnlocked = useCallback(
    (action: () => void) => {
      if (unlocked) {
        action();
      } else {
        openUnlockModal(action);
      }
    },
    [unlocked, openUnlockModal]
  );

  const lockEditing = useCallback(async () => {
    try {
      await fetch("/api/auth", { method: "DELETE" });
    } finally {
      setUnlocked(false);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { unlocked?: boolean; error?: string };

      if (!res.ok || !data.unlocked) {
        setError(data.error ?? "Incorrect passcode.");
        setSubmitting(false);
        return;
      }

      setUnlocked(true);
      setModalOpen(false);
      setPasscode("");
      setSubmitting(false);

      const cb = pendingActionRef.current;
      pendingActionRef.current = null;
      if (cb) cb();
    } catch {
      setError("Network error while checking passcode.");
      setSubmitting(false);
    }
  };

  return (
    <EditAuthContext.Provider
      value={{ unlocked, checking, openUnlockModal, requireUnlocked, lockEditing }}
    >
      {children}

      {modalOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-saffron-400/20 text-saffron-400">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-xl font-semibold">
                    Family Edit Access
                  </h2>
                  <p className="text-xs text-white/65">
                    Enter your family passcode to edit or add recipes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close passcode dialog"
                className="cursor-pointer rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <label
                htmlFor="family-passcode"
                className="block text-xs font-semibold uppercase tracking-wider text-navy-800"
              >
                Family Passcode
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-700/50" />
                <input
                  ref={inputRef}
                  id="family-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter family passcode..."
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 py-2.5 pl-10 pr-4 text-sm text-navy-950 focus:border-navy-900 focus:bg-white focus:outline-none"
                />
              </div>

              {error && (
                <p className="mt-2.5 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <p className="mt-3 text-xs text-navy-700/65">
                Stays unlocked on this browser for 30 days. Edits save directly
                to the cloud so the whole family sees them immediately.
              </p>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="cursor-pointer rounded-full border border-cream-300 px-4 py-2 text-xs font-semibold text-navy-800 transition hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !passcode.trim()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-navy-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Unlock Editing</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </EditAuthContext.Provider>
  );
}

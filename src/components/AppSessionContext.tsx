"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@clerk/nextjs";
import type { AppUserSession } from "@/lib/auth";

interface AppSessionContextValue extends AppUserSession {
  loading: boolean;
  refresh: () => Promise<void>;
}

const DEFAULT_SESSION: AppSessionContextValue = {
  signedIn: false,
  userId: null,
  email: null,
  imageUrl: null,
  isAdmin: false,
  canEdit: false,
  canAdd: false,
  loading: true,
  refresh: async () => {},
};

const AppSessionContext = createContext<AppSessionContextValue>(DEFAULT_SESSION);

export function useAppSession() {
  return useContext(AppSessionContext);
}

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [session, setSession] = useState<AppUserSession>({
    signedIn: false,
    userId: null,
    email: null,
    imageUrl: null,
    isAdmin: false,
    canEdit: false,
    canAdd: false,
  });
  const [loading, setLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AppUserSession;
        setSession(data);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setSession({
        signedIn: false,
        userId: null,
        email: null,
        imageUrl: null,
        isAdmin: false,
        canEdit: false,
        canAdd: false,
      });
      setLoading(false);
      return;
    }
    void fetchSession();
  }, [isLoaded, isSignedIn, userId, fetchSession]);

  return (
    <AppSessionContext.Provider
      value={{ ...session, loading, refresh: fetchSession }}
    >
      {children}
    </AppSessionContext.Provider>
  );
}

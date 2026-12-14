import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { currentUrl } from "@/lib/authReturnTo";
import { db } from "@/lib/db";
import { auth } from "@/lib/firebase";
import { getSessionUser } from "@/lib/server-fns";

function waitForAuthReady() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (auth.currentUser !== undefined && auth._isInitialized) return Promise.resolve(auth.currentUser);
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      unsub();
      resolve(fbUser);
    });
  });
}

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    const fbUser = await waitForAuthReady();
    if (!fbUser) return { user: null, error: null };
    try {
      const serverUser = await getSessionUser();
      if (serverUser) return { user: serverUser, error: null };
    } catch {
      return {
        user: {
          id: fbUser.uid,
          uid: fbUser.uid,
          email: fbUser.email || "",
          full_name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
          avatar_url: fbUser.photoURL || "",
          role: "user",
        },
        error: null,
      };
    }
    return {
      user: {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email || "",
        full_name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
        avatar_url: fbUser.photoURL || "",
        role: "user",
      },
      error: null,
    };
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);
  const syncedUidRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      queryClient.invalidateQueries({ queryKey: authQuery.queryKey });
      if (fbUser && syncedUidRef.current !== fbUser.uid) {
        syncedUidRef.current = fbUser.uid;
        db.User.upsert(fbUser.uid, {
          uid: fbUser.uid,
          email: fbUser.email || "",
          name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
          photo: fbUser.photoURL || "",
          last_login: new Date().toISOString(),
        }).catch(() => null);
      } else if (!fbUser) {
        syncedUidRef.current = null;
      }
    });
    return () => unsub();
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? { type: "unknown", message: error.message ?? "Failed to load session" } : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: async () => {
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        await signOut(auth).catch(() => null);
        window.location.href = window.location.origin;
      },
      navigateToLogin: () => {
        window.location.href = `/signin?returnTo=${encodeURIComponent(currentUrl())}`;
      },
    }),
    [data, error, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}

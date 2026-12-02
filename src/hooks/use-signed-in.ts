"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";

/** Signed in, once the persisted session has loaded; null while it is still unknown. */
export function useSignedIn(): boolean | null {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) setReady(true);
    else return useAuthStore.persist.onFinishHydration(() => setReady(true));
  }, []);
  return ready ? isAuthenticated : null;
}

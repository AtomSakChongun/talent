"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Other people change shared data too (a lead approving a skill request,
// say). Layout data is loaded once, so when someone comes back to the tab,
// ask the server for a fresh copy. The stores take the new data when it
// arrives. Spaced out so flicking between windows doesn't hammer the API.
export function useRefreshOnFocus(minIntervalMs = 10_000) {
  const router = useRouter();

  useEffect(() => {
    let last = Date.now();

    function refreshIfStale() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - last < minIntervalMs) return;
      last = Date.now();
      router.refresh();
    }

    window.addEventListener("focus", refreshIfStale);
    document.addEventListener("visibilitychange", refreshIfStale);
    return () => {
      window.removeEventListener("focus", refreshIfStale);
      document.removeEventListener("visibilitychange", refreshIfStale);
    };
  }, [router, minIntervalMs]);
}

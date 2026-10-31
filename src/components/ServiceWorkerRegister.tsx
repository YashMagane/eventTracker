"use client";

import { useEffect } from "react";
import { withBasePath } from "@/lib/basePath";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    void navigator.serviceWorker
      .register(withBasePath("/sw.js"), { scope: withBasePath("/") })
      .catch(() => {
        // Installability still works without the service worker.
      });
  }, []);

  return null;
}

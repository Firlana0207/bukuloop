"use client";

import React, { Suspense } from "react";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function TrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    try {
      let visitorId = localStorage.getItem("bukuloop_vid");
      if (!visitorId) {
        visitorId = "vid_" + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
        localStorage.setItem("bukuloop_vid", visitorId);
      }

      const fullPath = searchParams?.toString() ? `${pathname}?${searchParams.toString()}` : pathname;

      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: fullPath, visitorId }),
      }).catch((err) => {
        console.error("Failed to track page view:", err);
      });
    } catch (e) {
      // Ignore storage/network errors
    }
  }, [pathname, searchParams]);

  return null;
}

export default function PageViewTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerInner />
    </Suspense>
  );
}

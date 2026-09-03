"use client";

import { useEffect } from "react";
import { initAnalytics, trackEvent } from "@/lib/useAnalytics";
import { usePathname } from "@/i18n/routing";

export default function AnalyticsInitializer() {
  const pathname = usePathname();

  useEffect(() => {
    initAnalytics();
    // Track page view
    trackEvent({
      event_type: "page_view",
      page_url: typeof window !== "undefined" ? window.location.href : undefined,
    });
  }, [pathname]);

  return null;
}
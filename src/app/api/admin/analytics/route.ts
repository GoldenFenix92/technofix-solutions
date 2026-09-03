import { NextRequest, NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/api-auth";
import { createServiceClient } from "@/lib/supabase/service";

function getRangeDays(range: string): number {
  switch (range) {
    case "7d":
      return 7;
    case "90d":
      return 90;
    case "30d":
    default:
      return 30;
  }
}

export async function GET(request: NextRequest) {
  // Verify admin access (includes CSRF and rate limit)
  const authError = await verifyAdminAccess(request);
  if (authError) {
    return authError;
  }

  try {
    const supabase = createServiceClient();

    // Get query parameters for filtering
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") ?? "30d";
    const eventType = searchParams.get("eventType");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const days = getRangeDays(range);
    const since = startDate ?? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const until = endDate ?? new Date().toISOString();

    let query = supabase
      .from("analytics_events")
      .select(
        "id, user_id, session_id, event_type, event_properties, page_url, referrer, user_agent, ip_address, created_at",
      )
      .gte("created_at", since)
      .lte("created_at", until);

    if (eventType) {
      query = query.eq("event_type", eventType);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    const events = data ?? [];

    const totalEvents = events.length;
    const uniqueVisitors = new Set(events.map((e) => e.user_id || e.session_id)).size;
    const pageViews = events.filter((e) => e.event_type === "page_view").length;
    const purchases = events.filter(
      (e) =>
        e.event_type === "purchase" ||
        (e.event_type === "add_to_cart" &&
          e.event_properties?.stage === "completed"),
    ).length;
    const conversionRate = pageViews > 0 ? (purchases / pageViews) * 100 : 0;

    // Top pages
    const pageCounts = new Map<string, number>();
    events
      .filter((e) => e.event_type === "page_view" && e.page_url)
      .forEach((e) => {
        let path: string;
        try {
          path = new URL(e.page_url!).pathname;
        } catch {
          path = e.page_url!;
        }
        pageCounts.set(path, (pageCounts.get(path) ?? 0) + 1);
      });
    const topPages = Array.from(pageCounts.entries())
      .map(([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // Top event types
    const eventCounts = new Map<string, number>();
    events.forEach((e) => {
      eventCounts.set(e.event_type, (eventCounts.get(e.event_type) ?? 0) + 1);
    });
    const topEvents = Array.from(eventCounts.entries())
      .map(([event, count]) => ({ event, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Recent events
    const recentEvents = events
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 20);

    return NextResponse.json({
      totalEvents,
      uniqueVisitors,
      pageViews,
      conversionRate,
      topPages,
      topEvents,
      recentEvents,
      range,
    });
  } catch (error: any) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch analytics data" },
      { status: 500 },
    );
  }
}
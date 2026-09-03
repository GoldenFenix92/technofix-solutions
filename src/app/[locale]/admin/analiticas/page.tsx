"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Users,
} from "lucide-react";

interface AnalyticsEvent {
  id: string;
  user_id: string | null;
  session_id: string;
  event_type: string;
  event_properties: any;
  page_url: string | null;
  referrer: string | null;
  user_agent: string | null;
  ip_address: string | null;
  created_at: string;
}

interface AnalyticsStats {
  totalEvents: number;
  uniqueVisitors: number;
  pageViews: number;
  conversionRate: number;
  topPages: Array<{ page: string; views: number }>;
  topEvents: Array<{ event: string; count: number }>;
  recentEvents: AnalyticsEvent[];
}

export default function AdminAnalytics() {
  const t = useTranslations("admin.analytics");
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<string>("7d"); // 7d, 30d, 90d
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `/api/admin/analytics?range=${timeRange}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || `Error ${res.status}`);
        console.error("[Analytics] Error en API:", res.status, errData);
      }
    } catch (err) {
      console.error("[Analytics] Error fetching stats:", err);
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    fetchStats();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);
    
    setRefreshInterval(interval);
    
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [fetchStats, timeRange, refreshInterval]);

  if (loading && !stats) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center space-x-3">
          <Activity className="h-5 w-5 animate-spin" />
          <span>{t("loading")}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <span>{t("error")}</span>
        </div>
        <p className="text-red-500">{error}</p>
        <button
          onClick={fetchStats}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          {t("retry")}
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center space-x-3 py-12">
          <Activity className="h-6 w-6 text-gray-400" />
          <span className="text-gray-500">{t("noData")}</span>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString(undefined);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t("title")}</h1>
        <p className="text-sm text-gray-500 mt-1">{t("subtitle")}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-500">{t("totalEvents")}</h3>
              <p className="text-2xl font-bold">{formatNumber(stats.totalEvents)}</p>
            </div>
            <Activity className="h-5 w-5 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-500">{t("uniqueVisitors")}</h3>
              <p className="text-2xl font-bold">{formatNumber(stats.uniqueVisitors)}</p>
            </div>
            <Users className="h-5 w-5 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-500">{t("pageViews")}</h3>
              <p className="text-2xl font-bold">{formatNumber(stats.pageViews)}</p>
            </div>
            <BarChart3 className="h-5 w-5 text-purple-500" />
          </div>
        </div>
        
<div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-500">{t("conversionRate")}</h3>
                <p className="text-2xl font-bold">{stats.conversionRate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
          </div>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6 flex items-center space-x-4">
        <span className="text-sm font-medium">{t("timeRange")}:</span>
        <div className="flex space-x-2">
          {[ "7d", "30d", "90d" ].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded ${
                timeRange === range 
                  ? "bg-blue-500 text-white" 
                  : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              {range === "7d" ? t("last7Days") : range === "30d" ? t("last30Days") : t("last90Days")}
            </button>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Pages Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h2 className="mb-4 font-semibold">{t("topPages")}</h2>
          <div className="space-y-3">
            {stats.topPages.map((page, index) => (
              <div key={index} className="flex items-center justify-between pb-2 border-b">
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-medium">{page.page}</span>
                  <span className="block text-xs text-gray-500">
                    {formatNumber(page.views)} {t("views")}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-medium text-blue-600">{formatNumber(page.views)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Events Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
          <h2 className="mb-4 font-semibold">{t("topEvents")}</h2>
          <div className="space-y-3">
            {stats.topEvents.map((event, index) => (
              <div key={index} className="flex items-center justify-between pb-2 border-b">
                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-medium">{event.event}</span>
                  <span className="block text-xs text-gray-500">
                    {formatNumber(event.count)} {t("times")}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-medium text-green-600">{formatNumber(event.count)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">{t("recentEvents")}</h2>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder={t("searchEvents")}
              className="px-3 py-1.5 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={fetchStats}
              className="px-3 py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("time")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("event")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("page")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("visitor")}
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t("actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {stats.recentEvents.map((event, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-600">
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {formatDate(event.created_at)}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">
                    {event.event_type}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
                    {event.page_url ? new URL(event.page_url).pathname : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-2">
                    {event.user_id ? (
                      <>
                        <div className="h-3 w-3 bg-blue-500 rounded-full" />
                        <span className="text-xs">{t("registered")}</span>
                      </>
                    ) : (
                      <span className="text-xs">{t("anonymous")}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm space-x-2">
                    <button
                      className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded hover:bg-green-200"
                    >
                      {t("details")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
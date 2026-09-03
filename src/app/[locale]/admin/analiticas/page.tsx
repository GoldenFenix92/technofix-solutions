"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Users,
  X,
  Search,
  Pause,
  Play,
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
  const [isCancelled, setIsCancelled] = useState(false);
  const [timeRange, setTimeRange] = useState<string>("7d"); // 7d, 30d, 90d
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);

  const abortControllerRef = useRef<AbortController | null>(null);

  const handleCancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setIsCancelled(true);
    setError(null);
  }, []);

  const fetchStats = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    setIsCancelled(false);

    try {
      const url = `/api/admin/analytics?range=${timeRange}`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || `Error ${res.status}`);
        console.error("[Analytics] Error en API:", res.status, errData);
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        return;
      }
      console.error("[Analytics] Error fetching stats:", err);
      setError("Error de conexión");
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, [timeRange]);

  // Fetch when timeRange changes
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Periodic auto-refresh every 30 seconds if enabled and not errored/cancelled
  useEffect(() => {
    if (!autoRefreshEnabled || error || isCancelled) return;
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchStats, autoRefreshEnabled, error, isCancelled]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString(undefined);
  };

  // State: Loading without previous data
  if (loading && !stats && !isCancelled) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center space-y-4 py-16">
          <div className="flex items-center space-x-3">
            <Activity className="h-6 w-6 animate-spin text-accent-mint" />
            <span className="text-text-primary font-medium">{t("loading")}</span>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="flex items-center space-x-2 px-4 py-2 bg-bg-secondary hover:bg-bg-elevated border border-border-subtle hover:border-error/50 text-text-secondary hover:text-error rounded-lg text-sm transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>{t("cancelLoading")}</span>
          </button>
        </div>
      </div>
    );
  }

  // State: Cancelled
  if (isCancelled && !stats) {
    return (
      <div className="p-6">
        <div className="max-w-md mx-auto text-center py-16 space-y-4 bg-bg-elevated border border-border-subtle rounded-2xl p-8 shadow-card">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-text-primary">{t("cancelled")}</h2>
          <p className="text-sm text-text-secondary">{t("cancelledDesc")}</p>
          <button
            type="button"
            onClick={() => {
              setIsCancelled(false);
              fetchStats();
            }}
            className="px-5 py-2.5 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all cursor-pointer text-sm"
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  // State: Error
  if (error && !stats) {
    return (
      <div className="p-6">
        <div className="max-w-md mx-auto py-8 px-6 bg-error/10 border border-error/30 rounded-2xl space-y-4">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 text-error shrink-0" />
            <span className="font-semibold text-error">{t("error")}</span>
          </div>
          <p className="text-sm text-error/90 break-words">{error}</p>
          <div className="flex items-center space-x-3 pt-2">
            <button
              type="button"
              onClick={fetchStats}
              className="px-4 py-2 bg-accent-mint text-bg-primary font-bold text-sm rounded-lg hover:shadow-neon-mint transition-all cursor-pointer"
            >
              {t("retry")}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 bg-bg-secondary hover:bg-bg-elevated text-text-secondary text-sm rounded-lg border border-border-subtle transition-all cursor-pointer"
            >
              {t("cancel")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // State: No data available
  if (!stats) {
    return (
      <div className="p-6">
        <div className="flex flex-col items-center justify-center space-y-4 py-16">
          <Activity className="h-8 w-8 text-text-secondary" />
          <span className="text-text-secondary text-sm">{t("noData")}</span>
          <button
            type="button"
            onClick={fetchStats}
            className="px-4 py-2 bg-accent-mint text-bg-primary font-semibold text-sm rounded-lg hover:shadow-neon-mint transition-all cursor-pointer"
          >
            {t("retry")}
          </button>
        </div>
      </div>
    );
  }

  // Filter recent events by searchTerm
  const filteredEvents = stats.recentEvents.filter((event) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      event.event_type.toLowerCase().includes(term) ||
      (event.page_url && event.page_url.toLowerCase().includes(term)) ||
      (event.user_id && event.user_id.toLowerCase().includes(term)) ||
      (event.session_id && event.session_id.toLowerCase().includes(term))
    );
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">{t("title")}</h1>
          <p className="text-sm text-text-secondary mt-1">{t("subtitle")}</p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Auto Refresh Toggle */}
          <button
            type="button"
            onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              autoRefreshEnabled
                ? "bg-accent-mint/10 border-accent-mint/40 text-accent-mint"
                : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary"
            }`}
            title={autoRefreshEnabled ? t("autoRefreshOn") : t("autoRefreshOff")}
          >
            {autoRefreshEnabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{autoRefreshEnabled ? t("pauseAutoRefresh") : t("resumeAutoRefresh")}</span>
          </button>

          {/* Refresh / Cancel button */}
          {loading ? (
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-error/10 hover:bg-error/20 border border-error/40 text-error rounded-lg text-xs font-medium transition-all cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>{t("cancel")}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={fetchStats}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-bg-secondary hover:bg-bg-elevated border border-border-subtle text-text-primary rounded-lg text-xs font-medium transition-all cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t("refresh")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Error banner if background refresh fails */}
      {error && (
        <div className="flex items-center justify-between p-3 bg-error/10 border border-error/30 rounded-xl text-error text-xs">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={fetchStats}
              className="underline font-semibold cursor-pointer hover:opacity-80"
            >
              {t("retry")}
            </button>
            <button
              type="button"
              onClick={() => setError(null)}
              className="p-1 cursor-pointer hover:opacity-80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 shadow-card hover:border-accent-cyan/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{t("totalEvents")}</h3>
              <p className="text-2xl font-bold font-mono text-text-primary mt-1">{formatNumber(stats.totalEvents)}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-accent-cyan/10 text-accent-cyan">
              <Activity className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 shadow-card hover:border-accent-mint/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{t("uniqueVisitors")}</h3>
              <p className="text-2xl font-bold font-mono text-text-primary mt-1">{formatNumber(stats.uniqueVisitors)}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-accent-mint/10 text-accent-mint">
              <Users className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 shadow-card hover:border-purple-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{t("pageViews")}</h3>
              <p className="text-2xl font-bold font-mono text-text-primary mt-1">{formatNumber(stats.pageViews)}</p>
            </div>
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
              <BarChart3 className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-4 shadow-card hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{t("conversionRate")}</h3>
              <p className="text-2xl font-bold font-mono text-text-primary mt-1">{stats.conversionRate.toFixed(1)}%</p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex items-center space-x-3 bg-bg-elevated border border-border-subtle rounded-xl p-2 w-fit">
        <span className="text-xs font-semibold text-text-secondary uppercase px-2">{t("timeRange")}:</span>
        <div className="flex space-x-1">
          {["7d", "30d", "90d"].map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeRange === range
                  ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-secondary"
              }`}
            >
              {range === "7d" ? t("last7Days") : range === "30d" ? t("last30Days") : t("last90Days")}
            </button>
          ))}
        </div>
      </div>

      {/* Charts / Top Metrics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-5 shadow-card space-y-4">
          <h2 className="font-bold text-sm text-text-primary tracking-wide">{t("topPages")}</h2>
          {stats.topPages.length === 0 ? (
            <p className="text-xs text-text-secondary py-6 text-center">{t("noData")}</p>
          ) : (
            <div className="space-y-3">
              {stats.topPages.map((page, index) => (
                <div key={index} className="flex items-center justify-between pb-2 border-b border-border-subtle/50 text-xs">
                  <div className="flex-1 min-w-0 pr-3">
                    <span className="block font-mono text-text-primary truncate">{page.page}</span>
                    <span className="block text-[11px] text-text-secondary">
                      {formatNumber(page.views)} {t("views")}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-bold text-accent-cyan">{formatNumber(page.views)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Events */}
        <div className="bg-bg-elevated border border-border-subtle rounded-xl p-5 shadow-card space-y-4">
          <h2 className="font-bold text-sm text-text-primary tracking-wide">{t("topEvents")}</h2>
          {stats.topEvents.length === 0 ? (
            <p className="text-xs text-text-secondary py-6 text-center">{t("noData")}</p>
          ) : (
            <div className="space-y-3">
              {stats.topEvents.map((event, index) => (
                <div key={index} className="flex items-center justify-between pb-2 border-b border-border-subtle/50 text-xs">
                  <div className="flex-1 min-w-0 pr-3">
                    <span className="block font-medium text-text-primary truncate">{event.event}</span>
                    <span className="block text-[11px] text-text-secondary">
                      {formatNumber(event.count)} {t("times")}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono font-bold text-accent-mint">{formatNumber(event.count)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="bg-bg-elevated border border-border-subtle rounded-xl p-5 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-bold text-sm text-text-primary tracking-wide">{t("recentEvents")}</h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-text-secondary" />
            <input
              type="text"
              placeholder={t("searchEvents")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-bg-secondary border border-border-subtle rounded-lg text-xs text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-accent-mint transition-colors"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border-subtle text-xs">
            <thead>
              <tr className="text-text-secondary uppercase tracking-wider font-semibold text-[11px]">
                <th className="px-4 py-2.5 text-left">{t("time")}</th>
                <th className="px-4 py-2.5 text-left">{t("event")}</th>
                <th className="px-4 py-2.5 text-left">{t("page")}</th>
                <th className="px-4 py-2.5 text-left">{t("visitor")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/50">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-text-secondary">
                    {t("noData")}
                  </td>
                </tr>
              ) : (
                filteredEvents.map((event, index) => (
                  <tr key={index} className="hover:bg-bg-secondary/50 transition-colors">
                    <td className="px-4 py-3 text-text-secondary font-mono whitespace-nowrap">
                      {formatDate(event.created_at)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-accent-cyan">
                      {event.event_type}
                    </td>
                    <td className="px-4 py-3 text-text-secondary font-mono truncate max-w-[240px]">
                      {event.page_url ? (
                        (() => {
                          try {
                            return new URL(event.page_url).pathname;
                          } catch {
                            return event.page_url;
                          }
                        })()
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {event.user_id ? (
                        <div className="flex items-center space-x-1.5">
                          <div className="h-2 w-2 bg-accent-mint rounded-full shadow-neon-mint" />
                          <span className="text-accent-mint font-medium text-[11px]">{t("registered")}</span>
                        </div>
                      ) : (
                        <span className="text-text-secondary text-[11px]">{t("anonymous")}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
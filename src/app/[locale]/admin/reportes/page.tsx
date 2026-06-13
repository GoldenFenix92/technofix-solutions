"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, AlertTriangle, CheckCircle, Clock, Search } from "lucide-react";

interface ErrorReport {
  id: number;
  name: string;
  email: string;
  subject: string;
  status: "pending" | "reviewed" | "resolved";
  created_at: string;
}

export default function AdminErrorReports() {
  const t = useTranslations("admin.errorReports");
  const [reports, setReports] = useState<ErrorReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    try {
      const url = filter === "all" ? "/api/admin/error-reports" : `/api/admin/error-reports?status=${filter}`;
      const res = await fetch(url);
      if (res.ok) {
        setReports(await res.json());
      } else {
        const errData = await res.json().catch(() => ({}));
        setFetchError(errData.error || `Error ${res.status}`);
        console.error("[Reportes] Error en API:", res.status, errData);
      }
    } catch (err) {
      console.error("[Reportes] Error fetching reports:", err);
      setFetchError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const updateStatus = async (id: number, status: string) => {
    const res = await fetch("/api/admin/error-reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: status as ErrorReport["status"] } : r))
      );
    }
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock size={14} className="text-yellow-400" />;
      case "reviewed": return <Search size={14} className="text-accent-cyan" />;
      case "resolved": return <CheckCircle size={14} className="text-green-400" />;
      default: return null;
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "pending": return t("statusPending");
      case "reviewed": return t("statusReviewed");
      case "resolved": return t("statusResolved");
      default: return status;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <div className="flex items-center gap-3">
          <div className="flex bg-bg-secondary rounded-lg p-1">
            {["all", "pending", "reviewed", "resolved"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={"px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer " +
                  (filter === f
                    ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                    : "text-text-secondary hover:text-text-primary")}
              >
                {f === "all" ? t("all") : statusLabel(f)}
              </button>
            ))}
          </div>
          <button
            onClick={fetchReports}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-bg-secondary transition-colors cursor-pointer"
          >
            <RefreshCw size={18} className={`text-text-secondary ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-text-secondary text-sm">{t("loading")}</p>
      ) : fetchError ? (
        <div className="bg-error/10 border border-error/30 rounded-xl p-6 text-center">
          <AlertTriangle size={32} className="mx-auto text-error mb-3" />
          <p className="text-error text-sm font-semibold">{fetchError}</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-bg-secondary border border-border-subtle rounded-xl p-8 text-center">
          <AlertTriangle size={32} className="mx-auto text-text-secondary/30 mb-3" />
          <p className="text-text-secondary text-sm">{t("noReports")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-bg-secondary border border-border-subtle rounded-xl p-5 hover:border-border-neon transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-semibold text-text-primary text-sm truncate">
                      {report.subject}
                    </p>
                    <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider " +
                      (report.status === "pending" ? "bg-yellow-400/10 text-yellow-400" :
                       report.status === "reviewed" ? "bg-accent-cyan/10 text-accent-cyan" :
                       "bg-green-400/10 text-green-400")}
                    >
                      {statusIcon(report.status)}
                      {statusLabel(report.status)}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary mb-1">{report.name} &lt;{report.email}&gt;</p>
                  <p className="text-xs text-text-secondary/60">
                    {new Date(report.created_at).toLocaleDateString()} {new Date(report.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {report.status === "pending" && (
                    <button
                      onClick={() => updateStatus(report.id, "reviewed")}
                      className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-accent-cyan/10 text-accent-cyan rounded-lg hover:bg-accent-cyan/20 transition-colors cursor-pointer"
                    >
                      {t("markReviewed")}
                    </button>
                  )}
                  {report.status === "reviewed" && (
                    <button
                      onClick={() => updateStatus(report.id, "resolved")}
                      className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-green-400/10 text-green-400 rounded-lg hover:bg-green-400/20 transition-colors cursor-pointer"
                    >
                      {t("markResolved")}
                    </button>
                  )}
                  {report.status === "resolved" && (
                    <button
                      onClick={() => updateStatus(report.id, "pending")}
                      className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-yellow-400/10 text-yellow-400 rounded-lg hover:bg-yellow-400/20 transition-colors cursor-pointer"
                    >
                      {t("reopen")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

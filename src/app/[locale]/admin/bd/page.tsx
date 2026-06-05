"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import {
  Database,
  Play,
  Download,
  FileCode,
  AlertTriangle,
  Copy,
  Eye,
  EyeOff,
  CheckSquare,
  Wrench,
  Trash2,
} from "lucide-react";

interface TableMeta {
  name: string;
  columns: { column_name: string; data_type: string }[];
  size?: string;
}

export default function AdminBD() {
  const t = useTranslations("admin.database");
  const { addToast } = useToast();
  const { role, loading: authLoading } = useAuth();
  const router = useRouter();

  // Capa extra de protección: redirigir si no es admin
  useEffect(() => {
    if (!authLoading && role !== "admin") {
      router.push("/");
    }
  }, [authLoading, role, router]);

  // ----- Protección por clave maestra -----
  const [protectedMode, setProtectedMode] = useState(false);
  const [accessKey, setAccessKey] = useState("");
  const [showAccessKey, setShowAccessKey] = useState(false);
  const [keyError, setKeyError] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [checkingProtection, setCheckingProtection] = useState(true);

  useEffect(() => {
    fetch("/api/admin/keys")
      .then(res => res.json())
      .then((data: any[]) => {
        console.log("[AdminBD] Claves activas:", data);
        if (Array.isArray(data) && data.length > 0) {
          setProtectedMode(true);
        }
      })
      .catch(err => console.error("[AdminBD] Error obteniendo claves:", err))
      .finally(() => setCheckingProtection(false));
  }, []);

  const validateKey = async () => {
    const res = await fetch("/api/admin/validate-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: accessKey }),
    });
    const data = await res.json();
    console.log("[AdminBD] Validación de clave:", data);
    if (data.valid) {
      setUnlocked(true);
      setKeyError("");
    } else {
      setKeyError(data.error || t("invalidKey"));
    }
  };

  // ----- Consultas SQL -----
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ----- Exportación de tablas -----
  const [tables, setTables] = useState<TableMeta[]>([]);
  const [selectedTables, setSelectedTables] = useState<Set<string>>(new Set());
  const [exportType, setExportType] = useState<"ddl" | "dml">("ddl");
  const [exporting, setExporting] = useState(false);
  const [exportPreviewScript, setExportPreviewScript] = useState("");
  const [showExportPreview, setShowExportPreview] = useState(false);

  // ----- Scripts de administración -----
  const [adminAction, setAdminAction] = useState("");
  const [generating, setGenerating] = useState(false);
  const [adminPreviewScript, setAdminPreviewScript] = useState("");
  const [showAdminPreview, setShowAdminPreview] = useState(false);

  // Cargar lista de tablas
  useEffect(() => {
    fetch("/api/admin/database/tables")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTables(data);
      });
  }, []);

  // -----------------------------------------------
  // Renderizado condicional
  // -----------------------------------------------

  if (authLoading || checkingProtection) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center">
        <h2 className="text-2xl font-bold text-error">{t("accessDenied")}</h2>
        <p className="text-text-secondary mt-2">{t("accessDeniedMessage")}</p>
      </div>
    );
  }

  // Si hay protección por clave y no está desbloqueado, mostrar formulario
  if (protectedMode && !unlocked) {
    return (
      <div className="max-w-md mx-auto mt-20">
        <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
          <h2 className="text-xl font-bold text-text-primary text-center">{t("unlockTitle")}</h2>
          <p className="text-text-secondary text-sm text-center">{t("unlockMessage")}</p>
          <div className="relative">
            <input
              type={showAccessKey ? "text" : "password"}
              placeholder="00000000-0000-0000-0000-000000000000"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 pr-10 text-text-primary outline-none focus:border-accent-mint"
            />
            <button
              type="button"
              onClick={() => setShowAccessKey(!showAccessKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              tabIndex={-1}
            >
              {showAccessKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {keyError && <p className="text-error text-sm">{keyError}</p>}
          <button
            onClick={validateKey}
            className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all"
          >
            {t("unlock")}
          </button>
        </div>
      </div>
    );
  }

  // ---------- Panel normal (cuando está desbloqueado) ----------
  const executeQuery = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("queryError"));
      } else {
        const rows = data.result || [];
        setResult(rows);
        if (rows.length > 0) setColumns(Object.keys(rows[0]));
      }
    } catch (err) {
      setError(t("connectionError"));
    }
    setLoading(false);
  };

  const downloadCSV = () => {
    if (!result || result.length === 0) return;
    const headers = columns.join(",");
    const csvRows = result.map((row: any) =>
      columns
        .map((col) => {
          const val = row[col];
          if (val === null) return "";
          if (typeof val === "string") return `"${val.replace(/"/g, '""')}"`;
          return String(val);
        })
        .join(",")
    );
    const csv = [headers, ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = t("csvFilename");
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleTable = (tableName: string) => {
    const next = new Set(selectedTables);
    if (next.has(tableName)) {
      next.delete(tableName);
    } else {
      next.add(tableName);
    }
    setSelectedTables(next);
  };

  const selectAll = () => {
    if (selectedTables.size === tables.length) {
      setSelectedTables(new Set());
    } else {
      setSelectedTables(new Set(tables.map((tbl) => tbl.name)));
    }
  };

  const handleExport = async () => {
    if (selectedTables.size === 0) return;
    setExporting(true);
    setExportPreviewScript("");
    setShowExportPreview(false);
    try {
      const res = await fetch("/api/admin/database/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tables: [...selectedTables],
          type: exportType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || t("generatingError"), "error");
      } else {
        setExportPreviewScript(data.script);
        setShowExportPreview(true);
        addToast(t("exportSuccess"), "success");
      }
    } catch (err) {
      addToast(t("connectionError"), "error");
    }
    setExporting(false);
  };

  const downloadExportScript = () => {
    if (!exportPreviewScript) return;
    const blob = new Blob([exportPreviewScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `t("exportFilename", { type: exportType })`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyExportScript = () => {
    navigator.clipboard.writeText(exportPreviewScript);
    addToast(t("copySuccess"), "success");
  };

  const generateAdminScript = async () => {
    if (!adminAction) return;
    setGenerating(true);
    setAdminPreviewScript("");
    setShowAdminPreview(false);
    try {
      const payload: any = { action: adminAction };
      if (adminAction === "truncate-selected") {
        payload.tables = [...selectedTables];
      }
      const res = await fetch("/api/admin/database/admin-scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        addToast(data.error || t("generatingError"), "error");
      } else {
        setAdminPreviewScript(data.script);
        setShowAdminPreview(true);
        addToast("Script generado correctamente", "success");
      }
    } catch (err) {
      addToast(t("connectionError"), "error");
    }
    setGenerating(false);
  };

  const downloadAdminScript = () => {
    if (!adminPreviewScript) return;
    const blob = new Blob([adminPreviewScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `t("adminFilename")`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAdminScript = () => {
    navigator.clipboard.writeText(adminPreviewScript);
    addToast("Copiado al portapapeles", "success");
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Database size={28} className="text-accent-mint" />
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
      </div>

      {/* ==================== SECCIÓN 1: EXPORTAR TABLAS ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <CheckSquare size={20} className="text-accent-cyan" />
          {t("exportTitle")}
        </h2>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={tables.length > 0 && selectedTables.size === tables.length}
            onChange={selectAll}
            className="rounded accent-accent-mint"
          />
          <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-60 overflow-y-auto pr-2">
          {tables.map((tbl) => (
            <label
              key={tbl.name}
              className="flex items-center gap-2 cursor-pointer hover:bg-bg-primary/50 rounded-lg p-2 transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedTables.has(tbl.name)}
                onChange={() => toggleTable(tbl.name)}
                className="rounded accent-accent-mint"
              />
              <span className="text-sm text-text-primary">{tbl.name}</span>
              {tbl.size && tbl.size !== "unknown" && (
                <span className="text-xs text-text-secondary">({tbl.size})</span>
              )}
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">{t("type")}</label>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value as "ddl" | "dml")}
              className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint"
            >
              <option value="ddl">{t("ddl")}</option>
              <option value="dml">{t("dml")}</option>
            </select>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting || selectedTables.size === 0}
            className="px-4 py-2 bg-accent-cyan text-white rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Eye size={16} />
            {exporting ? t("exporting") : t("generate")}
          </button>
        </div>

        {showExportPreview && exportPreviewScript && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-text-primary">{t("preview")}</h3>
              <div className="flex gap-2">
                <button
                  onClick={copyExportScript}
                  className="px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"
                >
                  <Copy size={14} />
                  {t("copy")}
                </button>
                <button
                  onClick={downloadExportScript}
                  className="px-3 py-1.5 bg-accent-mint text-bg-primary rounded-lg text-xs font-semibold hover:shadow-neon-mint transition-all flex items-center gap-1"
                >
                  <Download size={14} />
                  {t("download")}
                </button>
                <button
                  onClick={() => { setExportPreviewScript(""); setShowExportPreview(false); }}
                  className="px-3 py-1.5 bg-error/20 border border-error/40 text-error rounded-lg text-xs font-semibold hover:bg-error/30 transition-all flex items-center gap-1"
                >
                  <Trash2 size={14} />
                  {t("clear")}
                </button>
              </div>
            </div>
            <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-96 overflow-y-auto whitespace-pre-wrap">
              {exportPreviewScript}
            </pre>
          </div>
        )}
      </div>

      {/* ==================== SECCIÓN 2: SCRIPTS DE ADMINISTRACIÓN ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Wrench size={20} className="text-accent-mint" />
          {t("adminScripts")}
        </h2>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">{t("action")}</label>
            <select
              value={adminAction}
              onChange={(e) => setAdminAction(e.target.value)}
              className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint"
            >
              <option value="">{t("selectAction")}</option>
              <option value="truncate-all">{t("truncateAll")}</option>
              <option value="truncate-selected">{t("truncateSelected")}</option>
              <option value="seed-users">{t("seedUsers")}</option>
              <option value="seed-data">{t("seedData")}</option>
              <option value="truncate-and-seed">{t("truncateAndSeed")}</option>
            </select>
          </div>

          {adminAction === "truncate-selected" && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={tables.length > 0 && selectedTables.size === tables.length}
                  onChange={selectAll}
                  className="rounded accent-accent-mint"
                />
                <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                {tables.map((tbl) => (
                  <label
                    key={tbl.name}
                    className="flex items-center gap-2 cursor-pointer hover:bg-bg-primary/50 rounded-lg p-1"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTables.has(tbl.name)}
                      onChange={() => toggleTable(tbl.name)}
                      className="rounded accent-accent-mint"
                    />
                    <span className="text-sm text-text-primary">{tbl.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={generateAdminScript}
            disabled={generating || !adminAction}
            className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <FileCode size={16} />
            {generating ? t("generating") : t("generateScript")}
          </button>
        </div>

        {showAdminPreview && adminPreviewScript && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-text-primary">{t("preview")}</h3>
              <div className="flex gap-2">
                <button
                  onClick={copyAdminScript}
                  className="px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"
                >
                  <Copy size={14} />
                  {t("copy")}
                </button>
                <button
                  onClick={downloadAdminScript}
                  className="px-3 py-1.5 bg-accent-mint text-bg-primary rounded-lg text-xs font-semibold hover:shadow-neon-mint transition-all flex items-center gap-1"
                >
                  <Download size={14} />
                  {t("download")}
                </button>
                <button
                  onClick={() => { setAdminPreviewScript(""); setShowAdminPreview(false); }}
                  className="px-3 py-1.5 bg-error/20 border border-error/40 text-error rounded-lg text-xs font-semibold hover:bg-error/30 transition-all flex items-center gap-1"
                >
                  <Trash2 size={14} />
                  {t("clear")}
                </button>
              </div>
            </div>
            <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-96 overflow-y-auto whitespace-pre-wrap">
              {adminPreviewScript}
            </pre>
          </div>
        )}
      </div>

      {/* ==================== SECCIÓN 3: CONSULTAS SQL ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Play size={20} className="text-accent-mint" />
          {t("queryTitle")}
        </h2>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <AlertTriangle size={16} className="text-amber-500" />
          <span>{t("readOnlyWarning")}</span>
        </div>

        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("placeholder")}
          rows={5}
          className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary font-mono text-sm outline-none focus:border-accent-mint resize-none"
        />

        <div className="flex gap-3">
          <button
            onClick={executeQuery}
            disabled={loading || !query.trim()}
            className="flex items-center gap-2 px-5 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50"
          >
            <Play size={16} />
            {loading ? t("executing") : t("execute")}
          </button>
          {query.trim() && (
            <button
              onClick={() => { setQuery(""); setResult(null); setColumns([]); setError(""); }}
              className="flex items-center gap-2 px-5 py-2 bg-error/20 border border-error/40 text-error rounded-xl hover:bg-error/30 transition-all"
            >
              <Trash2 size={16} />
              {t("clear")}
            </button>
          )}
          {result && result.length > 0 && (
            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 px-5 py-2 bg-bg-primary border border-border-subtle text-text-primary rounded-xl hover:border-accent-mint transition-all"
            >
              <Download size={16} />
              {t("downloadCSV")}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-error/10 border border-error rounded-xl p-3 text-sm text-error">
            {error}
          </div>
        )}

        {result && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm border border-border-subtle rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-bg-primary/50">
                  {columns.map((col) => (
                    <th key={col} className="text-left p-3 text-text-secondary font-semibold uppercase text-xs">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.map((row: any, idx: number) => (
                  <tr key={idx} className="border-t border-border-subtle/50 hover:bg-bg-elevated/30 transition-colors">
                    {columns.map((col) => (
                      <td key={col} className="p-3 text-text-primary text-xs">
                        {typeof row[col] === "object" ? JSON.stringify(row[col]) : String(row[col] ?? "—")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
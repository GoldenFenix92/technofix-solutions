"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { toastApiError } from "@/lib/toast-error";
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
  Table2,
  Search,
  BookOpen,
} from "lucide-react";

interface TableMeta {
  name: string;
  columns: { column_name: string; data_type: string }[];
  size?: string;
}

interface SequenceTable {
  table: string;
  column: string;
  seq: string;
}

interface ReadOnlyQuery {
  key: string;
  label_es: string;
  label_en: string;
  query: string;
}

export default function AdminBD() {
  const t = useTranslations("admin.database");
  const tr = useTranslations();
  const { addToast } = useToast();
  const { role, loading: authLoading } = useAuth();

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
        if (Array.isArray(data) && data.length > 0) setProtectedMode(true);
      })
      .catch(() => {})
      .finally(() => setCheckingProtection(false));
  }, []);

  const validateKey = async () => {
    const res = await fetch("/api/admin/validate-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: accessKey }),
    });
    const data = await res.json();
    if (data.valid) { setUnlocked(true); setKeyError(""); }
    else { setKeyError(data.error || t("invalidKey")); }
  };

  // ----- Consultas SQL -----
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [queryLoading, setQueryLoading] = useState(false);
  const [error, setError] = useState("");
  const [installSQL, setInstallSQL] = useState("");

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

  // ----- Reset IDs -----
  const [seqTables, setSeqTables] = useState<SequenceTable[]>([]);
  const [selectedSeqTables, setSelectedSeqTables] = useState<Set<string>>(new Set());

  // ----- Table Browser -----
  const [browseTable, setBrowseTable] = useState("");
  const [browseData, setBrowseData] = useState<any[]>([]);
  const [browseColumns, setBrowseColumns] = useState<string[]>([]);
  const [browseTotal, setBrowseTotal] = useState(0);
  const [browseSearch, setBrowseSearch] = useState("");
  const [browseSearchCol, setBrowseSearchCol] = useState("");
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseOffset, setBrowseOffset] = useState(0);

  // ----- Read-only Queries -----
  const [readOnlyQueries, setReadOnlyQueries] = useState<ReadOnlyQuery[]>([]);
  const [selectedROQuery, setSelectedROQuery] = useState("");
  const [roLoading, setRoLoading] = useState(false);

  // Cargar lista de tablas
  useEffect(() => {
    fetch("/api/admin/database/tables")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTables(data);
      });
    fetch("/api/admin/database/admin-scripts")
      .then((res) => res.json())
      .then((data) => {
        if (data?.queries) setReadOnlyQueries(data.queries);
        if (data?.sequence_tables) {
          setSeqTables(data.sequence_tables);
          setSelectedSeqTables(new Set(data.sequence_tables.map((st: SequenceTable) => st.table)));
        }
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
          <button onClick={validateKey} className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl hover:shadow-neon-mint transition-all">
            {t("unlock")}
          </button>
        </div>
      </div>
    );
  }

  // ---------- Handlers ----------
  const executeQuery = async () => {
    if (!query.trim()) return;
    setQueryLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || t("queryError")); setInstallSQL(data.installSQL || ""); }
      else {
        const rows = data.result || [];
        setResult(rows);
        setInstallSQL("");
        if (rows.length > 0) setColumns(Object.keys(rows[0]));
      }
    } catch { setError(t("connectionError")); setInstallSQL(""); }
    setQueryLoading(false);
  };

  const downloadCSV = () => {
    if (!result || result.length === 0) return;
    const headers = columns.join(",");
    const csvRows = result.map((row: any) =>
      columns.map((col) => {
        const val = row[col];
        if (val === null) return "";
        if (typeof val === "string") return `"${val.replace(/"/g, '""')}"`;
        return String(val);
      }).join(",")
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

  const toggleSeqTable = (tableName: string) => {
    const next = new Set(selectedSeqTables);
    if (next.has(tableName)) {
      next.delete(tableName);
    } else {
      next.add(tableName);
    }
    setSelectedSeqTables(next);
  };

  const selectAllSeq = () => {
    if (selectedSeqTables.size === seqTables.length) {
      setSelectedSeqTables(new Set());
    } else {
      setSelectedSeqTables(new Set(seqTables.map((st) => st.table)));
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
        body: JSON.stringify({ tables: [...selectedTables], type: exportType }),
      });
      const data = await res.json();
      if (!res.ok) toastApiError(tr, addToast, data, "admin.database.generatingError", "error");
      else { setExportPreviewScript(data.script); setShowExportPreview(true); addToast(t("exportSuccess"), "success"); }
    } catch { addToast(t("connectionError"), "error"); }
    setExporting(false);
  };

  const downloadExportScript = () => {
    if (!exportPreviewScript) return;
    const blob = new Blob([exportPreviewScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = t("exportFilename", { type: exportType });
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyExportScript = () => { navigator.clipboard.writeText(exportPreviewScript); addToast(t("copySuccess"), "success"); };

  const generateAdminScript = async () => {
    if (!adminAction) return;
    setGenerating(true);
    setAdminPreviewScript("");
    setShowAdminPreview(false);
    try {
      const payload: any = { action: adminAction };
      if (adminAction === "truncate-selected") payload.tables = [...selectedTables];
      if (adminAction === "reset-ids") payload.tables = [...selectedSeqTables];
      const res = await fetch("/api/admin/database/admin-scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) toastApiError(tr, addToast, data, "admin.database.generatingError", "error");
      else { setAdminPreviewScript(data.script); setShowAdminPreview(true); addToast(tr("admin.errors.scriptGenerated"), "success"); }
    } catch { addToast(t("connectionError"), "error"); }
    setGenerating(false);
  };

  const downloadAdminScript = () => {
    if (!adminPreviewScript) return;
    const blob = new Blob([adminPreviewScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = t("adminFilename");
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAdminScript = () => { navigator.clipboard.writeText(adminPreviewScript); addToast(tr("admin.errors.copiedToClipboard"), "success"); };

  const executeROQuery = async () => {
    const key = selectedROQuery;
    if (!key) return;
    setRoLoading(true);
    setError("");
    setResult(null);
    setInstallSQL("");
    try {
      const res = await fetch("/api/admin/database/readonly-queries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || t("queryError"));
      else {
        const rows = data.result || [];
        setResult(rows);
        if (rows.length > 0) setColumns(Object.keys(rows[0]));
      }
    } catch { setError(t("connectionError")); }
    setRoLoading(false);
  };

  const browseDataFetch = async (offsetVal = 0) => {
    if (!browseTable) return;
    setBrowseLoading(true);
    try {
      const res = await fetch("/api/admin/database/table-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: browseTable,
          search: browseSearch || undefined,
          column: browseSearchCol || undefined,
          limit: 50,
          offset: offsetVal,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setBrowseData(data.data);
        setBrowseTotal(data.total);
        setBrowseOffset(offsetVal);
        if (data.data.length > 0) setBrowseColumns(Object.keys(data.data[0]));
      }
    } catch { addToast(t("connectionError"), "error"); }
    setBrowseLoading(false);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Database size={28} className="text-accent-mint" />
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
      </div>

      {/* ==================== EXPORTAR TABLAS ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <CheckSquare size={20} className="text-accent-cyan" />
          {t("exportTitle")}
        </h2>
        <div className="flex items-center gap-2">
          <input type="checkbox" checked={tables.length > 0 && selectedTables.size === tables.length} onChange={selectAll} className="rounded accent-accent-mint" />
          <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-60 overflow-y-auto pr-2">
          {tables.map((tbl) => (
            <label key={tbl.name} className="flex items-center gap-2 cursor-pointer hover:bg-bg-primary/50 rounded-lg p-2 transition-colors">
              <input type="checkbox" checked={selectedTables.has(tbl.name)} onChange={() => toggleTable(tbl.name)} className="rounded accent-accent-mint" />
              <span className="text-sm text-text-primary">{tbl.name}</span>
              {tbl.size && tbl.size !== "unknown" && <span className="text-xs text-text-secondary">({tbl.size})</span>}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">{t("type")}</label>
            <select value={exportType} onChange={(e) => setExportType(e.target.value as "ddl" | "dml")}
              className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint">
              <option value="ddl">{t("ddl")}</option>
              <option value="dml">{t("dml")}</option>
            </select>
          </div>
          <button onClick={handleExport} disabled={exporting || selectedTables.size === 0}
            className="px-4 py-2 bg-accent-cyan text-white rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2">
            <Eye size={16} /> {exporting ? t("exporting") : t("generate")}
          </button>
        </div>
        {showExportPreview && exportPreviewScript && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-text-primary">{t("preview")}</h3>
              <div className="flex gap-2">
                <button onClick={copyExportScript} className="px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"><Copy size={14} /> {t("copy")}</button>
                <button onClick={downloadExportScript} className="px-3 py-1.5 bg-accent-mint text-bg-primary rounded-lg text-xs font-semibold hover:shadow-neon-mint transition-all flex items-center gap-1"><Download size={14} /> {t("download")}</button>
                <button onClick={() => { setExportPreviewScript(""); setShowExportPreview(false); }} className="px-3 py-1.5 bg-error/20 border border-error/40 text-error rounded-lg text-xs font-semibold hover:bg-error/30 transition-all flex items-center gap-1"><Trash2 size={14} /> {t("clear")}</button>
              </div>
            </div>
            <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-96 overflow-y-auto whitespace-pre-wrap">{exportPreviewScript}</pre>
          </div>
        )}
      </div>

      {/* ==================== SCRIPTS DE ADMINISTRACIÓN ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Wrench size={20} className="text-accent-mint" />
          {t("adminScripts")}
        </h2>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">{t("action")}</label>
            <select value={adminAction} onChange={(e) => setAdminAction(e.target.value)}
              className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint">
              <option value="">{t("selectAction")}</option>
              <option value="truncate-all">{t("truncateAll")}</option>
              <option value="truncate-selected">{t("truncateSelected")}</option>
              <option value="reset-ids">{t("resetIds")}</option>
              <option value="seed-users">{t("seedUsers")}</option>
              <option value="seed-data">{t("seedData")}</option>
              <option value="truncate-and-seed">{t("truncateAndSeed")}</option>
            </select>
          </div>
          <button onClick={generateAdminScript} disabled={generating || !adminAction}
            className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2">
            <FileCode size={16} /> {generating ? t("generating") : t("generateScript")}
          </button>
        </div>

        {adminAction === "truncate-selected" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={tables.length > 0 && selectedTables.size === tables.length} onChange={selectAll} className="rounded accent-accent-mint" />
              <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {tables.map((tbl) => (
                <label key={tbl.name} className="flex items-center gap-2 cursor-pointer hover:bg-bg-primary/50 rounded-lg p-1">
                  <input type="checkbox" checked={selectedTables.has(tbl.name)} onChange={() => toggleTable(tbl.name)} className="rounded accent-accent-mint" />
                  <span className="text-sm text-text-primary">{tbl.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {adminAction === "reset-ids" && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={seqTables.length > 0 && selectedSeqTables.size === seqTables.length} onChange={selectAllSeq} className="rounded accent-accent-mint" />
              <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {seqTables.map((st) => (
                <label key={st.table} className="flex items-center gap-2 cursor-pointer hover:bg-bg-primary/50 rounded-lg p-1">
                  <input type="checkbox" checked={selectedSeqTables.has(st.table)} onChange={() => toggleSeqTable(st.table)} className="rounded accent-accent-mint" />
                  <div className="flex flex-col">
                    <span className="text-sm text-text-primary">{st.table}</span>
                    <span className="text-[10px] text-text-secondary font-mono">{st.seq}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {showAdminPreview && adminPreviewScript && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-text-primary">{t("preview")}</h3>
              <div className="flex gap-2">
                <button onClick={copyAdminScript} className="px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"><Copy size={14} /> {t("copy")}</button>
                <button onClick={downloadAdminScript} className="px-3 py-1.5 bg-accent-mint text-bg-primary rounded-lg text-xs font-semibold hover:shadow-neon-mint transition-all flex items-center gap-1"><Download size={14} /> {t("download")}</button>
                <button onClick={() => { setAdminPreviewScript(""); setShowAdminPreview(false); }} className="px-3 py-1.5 bg-error/20 border border-error/40 text-error rounded-lg text-xs font-semibold hover:bg-error/30 transition-all flex items-center gap-1"><Trash2 size={14} /> {t("clear")}</button>
              </div>
            </div>
            <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-96 overflow-y-auto whitespace-pre-wrap">{adminPreviewScript}</pre>
          </div>
        )}
      </div>

      {/* ==================== NAVEGADOR DE TABLAS ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Table2 size={20} className="text-accent-cyan" />
          {t("browserTitle")}
        </h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-text-secondary mb-1">{t("browserSelectTable")}</label>
            <select value={browseTable} onChange={(e) => { setBrowseTable(e.target.value); setBrowseData([]); setBrowseColumns([]); setBrowseTotal(0); }}
              className="w-full bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint">
              <option value="">{t("browserSelectTable")}</option>
              {tables.map((tbl) => <option key={tbl.name} value={tbl.name}>{tbl.name}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs text-text-secondary mb-1">{t("browserColumn")}</label>
            <select value={browseSearchCol} onChange={(e) => setBrowseSearchCol(e.target.value)}
              className="w-full bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint">
              <option value="">{t("browserAllColumns")}</option>
              {browseColumns.map((col) => <option key={col} value={col}>{col}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs text-text-secondary mb-1">{t("browserSearch")}</label>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input type="text" value={browseSearch} onChange={(e) => setBrowseSearch(e.target.value)}
                placeholder={t("browserSearchPlaceholder")}
                className="w-full bg-bg-primary border border-border-subtle rounded-xl pl-9 pr-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint" />
            </div>
          </div>
          <button onClick={() => browseDataFetch(0)} disabled={!browseTable || browseLoading}
            className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2">
            <Search size={16} /> {browseLoading ? t("executing") : t("browserSearch")}
          </button>
        </div>

        {browseData.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-text-secondary">
              <span>{t("browserTotal", { count: browseTotal })}</span>
              <div className="flex gap-2">
                <button onClick={() => browseDataFetch(browseOffset - 50)} disabled={browseOffset === 0}
                  className="px-2 py-1 bg-bg-primary border border-border-subtle rounded-lg hover:border-accent-mint transition-all disabled:opacity-30 cursor-pointer">
                  {t("browserPrev")}
                </button>
                <button onClick={() => browseDataFetch(browseOffset + 50)} disabled={browseOffset + 50 >= browseTotal}
                  className="px-2 py-1 bg-bg-primary border border-border-subtle rounded-lg hover:border-accent-mint transition-all disabled:opacity-30 cursor-pointer">
                  {t("browserNext")}
                </button>
              </div>
            </div>
            <div className="overflow-x-auto max-h-80 overflow-y-auto border border-border-subtle rounded-xl">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-bg-primary/50 text-text-secondary uppercase tracking-wider sticky top-0">
                    {browseColumns.map((col) => <th key={col} className="text-left p-2 font-semibold">{col}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {browseData.map((row: any, idx: number) => (
                    <tr key={idx} className="border-t border-border-subtle/30 hover:bg-bg-elevated/20 transition-colors">
                      {browseColumns.map((col) => (
                        <td key={col} className="p-2 text-text-primary">
                          {row[col] === null ? <span className="text-text-secondary/50">NULL</span>
                            : typeof row[col] === "object" ? JSON.stringify(row[col])
                            : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ==================== QUERYS DE SOLO LECTURA ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <BookOpen size={20} className="text-accent-cyan" />
          {t("readOnlyTitle")}
        </h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[250px]">
            <label className="block text-xs text-text-secondary mb-1">{t("readOnlySelect")}</label>
            <select value={selectedROQuery} onChange={(e) => setSelectedROQuery(e.target.value)}
              className="w-full bg-bg-primary border border-border-subtle rounded-xl px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-mint">
              <option value="">{t("readOnlySelect")}</option>
              {readOnlyQueries.map((rq) => (
                <option key={rq.key} value={rq.key}>{rq.label_es}</option>
              ))}
            </select>
          </div>
          <button onClick={executeROQuery} disabled={roLoading || !selectedROQuery}
            className="px-4 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50 flex items-center gap-2">
            <Play size={16} /> {roLoading ? t("executing") : t("execute")}
          </button>
        </div>
      </div>

      {/* ==================== CONSULTAS SQL ==================== */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <Play size={20} className="text-accent-mint" />
          {t("queryTitle")}
        </h2>
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <AlertTriangle size={16} className="text-amber-500" />
          <span>{t("readOnlyWarning")}</span>
        </div>

        <textarea value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={t("placeholder")} rows={5}
          className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary font-mono text-sm outline-none focus:border-accent-mint resize-none" />

        <div className="flex gap-3">
          <button onClick={executeQuery} disabled={queryLoading || !query.trim()}
            className="flex items-center gap-2 px-5 py-2 bg-accent-mint text-bg-primary rounded-xl hover:shadow-neon-mint transition-all disabled:opacity-50">
            <Play size={16} /> {queryLoading ? t("executing") : t("execute")}
          </button>
          {query.trim() && (
            <button onClick={() => { setQuery(""); setResult(null); setColumns([]); setError(""); setInstallSQL(""); }}
              className="flex items-center gap-2 px-5 py-2 bg-error/20 border border-error/40 text-error rounded-xl hover:bg-error/30 transition-all">
              <Trash2 size={16} /> {t("clear")}
            </button>
          )}
          {result && result.length > 0 && (
            <button onClick={downloadCSV}
              className="flex items-center gap-2 px-5 py-2 bg-bg-primary border border-border-subtle text-text-primary rounded-xl hover:border-accent-mint transition-all">
              <Download size={16} /> {t("downloadCSV")}
            </button>
          )}
        </div>

        {error && (
  <div>
    <div className="bg-error/10 border border-error rounded-xl p-3 text-sm text-error">{error}</div>
    {installSQL && (
      <div className="mt-2">
        <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-60 overflow-y-auto whitespace-pre-wrap select-all">{installSQL}</pre>
        <button onClick={() => navigator.clipboard.writeText(installSQL).then(() => addToast(tr("admin.errors.sqlCopied"), "success"))}
          className="mt-2 px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"><Copy size={14} /> Copiar SQL</button>
      </div>
    )}
  </div>
)}

        {result && (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm border border-border-subtle rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-bg-primary/50">
                  {columns.map((col) => (
                    <th key={col} className="text-left p-3 text-text-secondary font-semibold uppercase text-xs">{col}</th>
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

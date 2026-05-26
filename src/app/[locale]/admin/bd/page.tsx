"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { Database, Play, Download, FileCode, AlertTriangle, Copy, Eye, CheckSquare } from "lucide-react";

interface TableMeta {
  name: string;
  columns: { column_name: string; data_type: string }[];
  size: string;
}

export default function AdminBD() {
  const t = useTranslations("admin.database");
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [columns, setColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tables, setTables] = useState<TableMeta[]>([]);
  const [selectedTables, setSelectedTables] = useState<Set<string>>(new Set());
  const [exportType, setExportType] = useState<"ddl" | "dml">("ddl");
  const [exporting, setExporting] = useState(false);
  const [previewScript, setPreviewScript] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  // Cargar lista de tablas
  useEffect(() => {
    fetch("/api/admin/database/tables")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTables(data);
      });
  }, []);

  const executeQuery = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setShowPreview(false);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Error al ejecutar la consulta");
      } else {
        const rows = data.result || [];
        setResult(rows);
        if (rows.length > 0) setColumns(Object.keys(rows[0]));
      }
    } catch (err) {
      setError("Error de conexión");
    }
    setLoading(false);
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
    setPreviewScript("");
    setShowPreview(false);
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
        addToast(data.error || "Error al exportar", "error");
      } else {
        setPreviewScript(data.script);
        setShowPreview(true);
        addToast("Script generado correctamente", "success");
      }
    } catch (err) {
      addToast("Error de conexión", "error");
    }
    setExporting(false);
  };

  const downloadScript = () => {
    if (!previewScript) return;
    const blob = new Blob([previewScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `export_${exportType}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyScript = () => {
    navigator.clipboard.writeText(previewScript);
    addToast("Copiado al portapapeles", "success");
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
    a.download = "resultado.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Database size={28} className="text-accent-mint" />
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
      </div>

      {/* Sección de exportación con checkboxes */}
      <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle space-y-4 mb-8">
        <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
          <CheckSquare size={20} className="text-accent-cyan" />
          {t("exportTitle")}
        </h2>

        {/* Checkbox "Seleccionar todas" */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={tables.length > 0 && selectedTables.size === tables.length}
            onChange={selectAll}
            className="rounded accent-accent-mint"
          />
          <span className="text-sm text-text-primary font-medium">{t("selectAll")}</span>
        </div>

        {/* Lista de tablas con checkboxes */}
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
              <span className="text-xs text-text-secondary">({tbl.size})</span>
            </label>
          ))}
        </div>

        {/* Selección de tipo y botón exportar */}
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

        {/* Previsualización del script */}
        {showPreview && previewScript && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-text-primary">{t("preview")}</h3>
              <div className="flex gap-2">
                <button
                  onClick={copyScript}
                  className="px-3 py-1.5 bg-bg-primary border border-border-subtle text-text-primary rounded-lg text-xs font-semibold hover:border-accent-mint transition-all flex items-center gap-1"
                >
                  <Copy size={14} />
                  {t("copy")}
                </button>
                <button
                  onClick={downloadScript}
                  className="px-3 py-1.5 bg-accent-mint text-bg-primary rounded-lg text-xs font-semibold hover:shadow-neon-mint transition-all flex items-center gap-1"
                >
                  <Download size={14} />
                  {t("download")}
                </button>
              </div>
            </div>
            <pre className="bg-bg-primary border border-border-subtle rounded-xl p-4 text-text-primary text-xs font-mono max-h-96 overflow-y-auto whitespace-pre-wrap">
              {previewScript}
            </pre>
          </div>
        )}
      </div>

      {/* Consultas SQL (sin cambios) */}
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
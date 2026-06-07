"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { RefreshCw, Trash2, HardDrive } from "lucide-react";
import { useToast } from "@/context/ToastContext";

interface FileInfo {
  name: string;
  url: string;
  size_mb: string;
  used: boolean;
  created_at: string;
  bucket: string;
}

export default function AdminAuditoria() {
  const t = useTranslations("admin.auditoria");
  const { addToast } = useToast();
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchAudit = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/storage-audit");
    if (res.ok) setFiles(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => { fetchAudit(); }, [fetchAudit]);

  const toggleSelect = (name: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const deleteSelected = async () => {
    if (selected.size === 0) return;
    if (!confirm(t("deleteConfirm"))) return;

    // Agrupar archivos seleccionados por bucket
    const selectedFiles = files.filter((f) => selected.has(f.name));
    const byBucket = new Map<string, string[]>();
    for (const f of selectedFiles) {
      const list = byBucket.get(f.bucket) || [];
      list.push(f.name);
      byBucket.set(f.bucket, list);
    }

    // Enviar una solicitud DELETE por bucket
    const results = await Promise.all(
      [...byBucket.entries()].map(([bucket, fileNames]) =>
        fetch("/api/admin/storage-audit", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileNames, bucket }),
        }),
      ),
    );

    if (results.every((r) => r.ok)) {
      addToast(t("deleteSuccess"), "success");
      setSelected(new Set());
      fetchAudit();
    } else {
      addToast(t("deleteError"), "error");
    }
  };

  const totalSize = files.reduce((sum, f) => sum + parseFloat(f.size_mb), 0);
  const orphanSize = files.filter((f) => !f.used).reduce((sum, f) => sum + parseFloat(f.size_mb), 0);
  const orphanCount = files.filter((f) => !f.used).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary flex items-center gap-2">
          <HardDrive size={24} className="text-accent-mint" />
          {t("title")}
        </h1>
        <button onClick={fetchAudit} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors" title={t("refresh")}>
          <RefreshCw size={18} className="text-text-secondary" />
        </button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-bg-secondary rounded-xl p-4 border border-border-subtle">
          <p className="text-text-secondary text-sm">{t("totalFiles")}</p>
          <p className="text-2xl font-bold text-text-primary">{files.length}</p>
        </div>
        <div className="bg-bg-secondary rounded-xl p-4 border border-border-subtle">
          <p className="text-text-secondary text-sm">{t("totalSize")}</p>
          <p className="text-2xl font-bold text-text-primary">{totalSize.toFixed(2)} MB</p>
        </div>
        <div className="bg-bg-secondary rounded-xl p-4 border border-border-subtle">
          <p className="text-text-secondary text-sm">{t("orphanFiles")}</p>
          <p className="text-2xl font-bold text-error">{orphanCount} ({orphanSize.toFixed(2)} MB)</p>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden overflow-x-auto">
        <table className="w-full text-sm min-w-[600px]">
          <thead>
            <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
              <th className="text-left p-3">
                <input
                  type="checkbox"
                  onChange={(e) => {
                    if (e.target.checked) setSelected(new Set(files.filter((f) => !f.used).map((f) => f.name)));
                    else setSelected(new Set());
                  }}
                  checked={orphanCount > 0 && selected.size === orphanCount}
                />
              </th>
              <th className="text-left p-3">{t("image")}</th>
              <th className="text-left p-3">{t("name")}</th>
              <th className="text-left p-3 hidden sm:table-cell">{t("size")}</th>
              <th className="text-left p-3">{t("status")}</th>
            </tr>
          </thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.name} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                <td className="p-3">
                  {!file.used && (
                    <input
                      type="checkbox"
                      checked={selected.has(file.name)}
                      onChange={() => toggleSelect(file.name)}
                    />
                  )}
                </td>
                <td className="p-3">
                  <img src={file.url} alt={file.name} className="w-10 h-10 object-cover rounded-lg" />
                </td>
                <td className="p-3 text-text-primary text-xs font-mono">{file.name}</td>
                <td className="p-3 text-text-secondary text-xs hidden sm:table-cell">{file.size_mb} MB</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      file.used ? "bg-accent-mint/10 text-accent-mint" : "bg-error/10 text-error"
                    }`}
                  >
                    {file.used ? t("used") : t("orphan")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Botón eliminar seleccionados */}
      {selected.size > 0 && (
        <div className="mt-4">
          <button
            onClick={deleteSelected}
            className="flex items-center gap-2 px-4 py-2 bg-error text-white rounded-xl hover:bg-error/80 transition-all text-sm font-semibold"
          >
            <Trash2 size={16} />
            {t("deleteSelected", { count: selected.size })}
          </button>
        </div>
      )}
    </div>
  );
}

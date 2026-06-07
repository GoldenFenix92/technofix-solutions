"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Modal from "./Modal";
import FormField from "./FormField";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName }: DeleteConfirmModalProps) {
  const t = useTranslations("deleteConfirm");
  const [confirmText, setConfirmText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setConfirmText("");
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (confirmText === "DELETE") {
      onConfirm();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("title")} size="sm">
      <div className="space-y-4">
        <p className="text-sm text-text-secondary leading-relaxed">
          {t("message", { item: itemName })}
        </p>
        <p className="text-xs text-error font-semibold uppercase tracking-wider">
          {t.rich("instruction", {
            code: (children) => (
              <span className="font-mono text-xs bg-error/10 px-1.5 py-0.5 rounded border border-error/20 font-bold">{children}</span>
            )
          })}
        </p>
        <FormField
          label={t("label")}
          name="confirmText"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="DELETE"
        />
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
          >
            {t("cancel")}
          </button>
          <button
            onClick={handleConfirm}
            disabled={confirmText !== "DELETE"}
            className="px-4 py-2 rounded-lg bg-error text-white font-semibold text-sm hover:bg-error/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {t("delete")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

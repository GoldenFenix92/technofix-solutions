"use client";

import { useState, useEffect } from "react";
import Modal from "./Modal";
import FormField from "./FormField";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName }: DeleteConfirmModalProps) {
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
    <Modal isOpen={isOpen} onClose={onClose} title="Confirmar eliminación" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-text-secondary leading-relaxed">
          Esta acción es destructiva. ¿Estás seguro de que deseas eliminar <strong className="text-text-primary">{itemName}</strong>?
        </p>
        <p className="text-xs text-error font-semibold uppercase tracking-wider">
          Para confirmar, por favor escribe <span className="font-mono text-xs bg-error/10 px-1.5 py-0.5 rounded border border-error/20 font-bold">DELETE</span> a continuación:
        </p>
        <FormField
          label="Escribe DELETE para continuar"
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
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={confirmText !== "DELETE"}
            className="px-4 py-2 rounded-lg bg-error text-white font-semibold text-sm hover:bg-error/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Eliminar
          </button>
        </div>
      </div>
    </Modal>
  );
}

"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { X, CheckCircle2, XCircle, AlertTriangle, Info } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      removeToast(id);
    }, 5000);
  }, [removeToast]);

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case "success":
        return {
          border: "border-accent-mint/30 shadow-neon-mint/20",
          icon: <CheckCircle2 className="text-accent-mint shrink-0" size={18} />,
          textColor: "text-text-primary",
        };
      case "error":
        return {
          border: "border-error/30 shadow-error/20",
          icon: <XCircle className="text-error shrink-0" size={18} />,
          textColor: "text-text-primary",
        };
      case "warning":
        return {
          border: "border-amber-500/30 shadow-amber-500/20",
          icon: <AlertTriangle className="text-amber-500 shrink-0" size={18} />,
          textColor: "text-text-primary",
        };
      case "info":
      default:
        return {
          border: "border-accent-cyan/30 shadow-neon-cyan/20",
          icon: <Info className="text-accent-cyan shrink-0" size={18} />,
          textColor: "text-text-primary",
        };
    }
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const styles = getToastStyles(toast.type);
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-xl border bg-bg-secondary/80 backdrop-blur-md shadow-lg animate-slide-in ${styles.border}`}
              role="alert"
            >
              <div className="flex items-center gap-3">
                {styles.icon}
                <p className={`text-sm font-medium ${styles.textColor}`}>{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe usarse dentro de un ToastProvider");
  }
  return context;
}

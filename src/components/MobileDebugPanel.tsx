"use client";

import { useEffect, useState } from "react";

export default function MobileDebugPanel() {
  const [errors, setErrors] = useState<string[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    const originalError = console.error;
    console.error = (...args: any[]) => {
      setErrors((prev) => [...prev, args.join(" ")]);
      originalError.apply(console, args);
    };

    window.onerror = (message, source, lineno, colno, error) => {
      setErrors((prev) => [...prev, `${message} (${source}:${lineno}:${colno})`]);
      return true;
    };

    window.onunhandledrejection = (event) => {
      setErrors((prev) => [...prev, `Promise rejection: ${event.reason}`]);
    };
  }, []);

  if (process.env.NODE_ENV !== "development") return null;

  return (
    <>
      <button
        onClick={() => setVisible(!visible)}
        className="fixed bottom-4 left-4 z-[999] bg-error text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg pointer-events-auto"
      >
        {errors.length} errores
      </button>
      {visible && (
        <div className="fixed bottom-12 left-4 right-4 z-[998] bg-bg-elevated border border-error rounded-2xl p-4 shadow-2xl max-h-60 overflow-y-auto pointer-events-auto">
          <h3 className="text-sm font-bold text-error mb-2">Consola de errores</h3>
          {errors.length === 0 ? (
            <p className="text-xs text-text-secondary">Sin errores</p>
          ) : (
            errors.map((err, i) => (
              <p key={i} className="text-xs text-text-primary border-b border-border-subtle py-1">
                {err}
              </p>
            ))
          )}
        </div>
      )}
    </>
  );
}
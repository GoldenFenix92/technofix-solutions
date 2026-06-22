"use client";

import { XCircle } from "lucide-react";
import Link from "next/link";

export default function StripeCancelPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-4">
      <div className="bg-bg-secondary border border-border-subtle rounded-2xl p-8 max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-yellow-400/20 flex items-center justify-center mx-auto">
          <XCircle size={40} className="text-yellow-400" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary">Pago cancelado</h1>
        <p className="text-text-secondary text-sm">
          El pago fue cancelado. No se realizó ningún cargo. Puedes intentar de nuevo cuando quieras.
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/checkout"
            className="w-full py-3 bg-accent-mint text-bg-primary font-bold rounded-xl text-center hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all"
          >
            Reintentar pago
          </Link>
          <Link
            href="/"
            className="w-full py-3 border border-accent-cyan text-accent-cyan font-bold rounded-xl text-center hover:bg-accent-cyan/10 transition-all"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

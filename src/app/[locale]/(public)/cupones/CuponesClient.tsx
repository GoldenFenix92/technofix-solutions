"use client";

import { useState, useEffect } from "react";
import CouponCard from "@/components/CouponCard";
import { AlertCircle } from "lucide-react";

interface Coupon {
  id: number;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_order_amount: number;
  valid_from: string;
  valid_until: string | null;
  active: boolean;
}

export default function CuponesClient({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [coupons] = useState<Coupon[]>(initialCoupons);
  const [simulatedLoading, setSimulatedLoading] = useState(true);

  // 1.5 Seconds simulated load sequence for visual immersion
  useEffect(() => {
    const timer = setTimeout(() => setSimulatedLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (simulatedLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all duration-1000">
        <div className="w-10 h-10 border-3 border-accent-cyan border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          Cargando cupones...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Banner Section */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px] transition-all duration-1000">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-cyan/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-magenta/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            CUPONES <span className="text-accent-cyan font-mono text-glow">DE DESCUENTO</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">
            Ahorra al máximo en tus compras aplicando nuestros códigos promocionales vigentes en el carrito de compras.
          </p>
        </div>

        {/* Coupon Grid */}
        {coupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border-subtle rounded-3xl bg-bg-secondary/10">
            <AlertCircle size={48} className="text-text-secondary/40 mb-4" />
            <h3 className="text-lg font-bold text-text-primary mb-1">Sin cupones vigentes</h3>
            <p className="text-text-secondary text-sm">No hay códigos promocionales disponibles al público en este momento.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

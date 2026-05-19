"use client";

import { useState, useEffect } from "react";
import { Cpu, ShieldCheck, ArrowRight, Layers } from "lucide-react";

interface Bundle {
  id: number;
  name: string;
  description: string;
  originalPrice: number;
  promoPrice: number;
  items: string[];
  gradient: string;
  shadow: string;
  badge: string;
}

const bundles: Bundle[] = [
  {
    id: 1,
    name: "CYBER OVERLORD COMBO",
    description: "El paquete definitivo para creadores de contenido exigentes y gamers de nivel competitivo.",
    originalPrice: 1299,
    promoPrice: 1099,
    items: [
      "Procesador Intel Core i9-14900K",
      "Memoria RAM DDR5 RGB 64GB (2x32GB)",
      "Sistema Liquid Cooling ARGB 360mm",
    ],
    gradient: "from-accent-mint to-accent-cyan",
    shadow: "hover:shadow-[0_0_15px_var(--accent-mint-glow)]",
    badge: "Más Popular",
  },
  {
    id: 2,
    name: "GAMING STARTER KIT",
    description: "Arma tu primera estación de batalla con rendimiento óptimo para todos los juegos modernos a 1080p.",
    originalPrice: 599,
    promoPrice: 499,
    items: [
      "Procesador AMD Ryzen 5 7600X",
      "Placa Madre B650 Gaming Wi-Fi",
      "Memoria RAM DDR5 32GB (2x16GB)",
    ],
    gradient: "from-accent-cyan to-accent-magenta",
    shadow: "hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]",
    badge: "Excelente Valor",
  },
  {
    id: 3,
    name: "STREAMER ELITE BUNDLE",
    description: "Captura y transmite en alta resolución con calidad de estudio profesional sin perder rendimiento.",
    originalPrice: 850,
    promoPrice: 720,
    items: [
      "Cámara Web 4K Ultra-HD",
      "Micrófono Condensador USB de Estudio",
      "Tarjeta de Captura de Video PCIe",
    ],
    gradient: "from-accent-magenta to-accent-mint",
    shadow: "hover:shadow-[0_0_15px_rgba(217,70,239,0.4)]",
    badge: "Edición Creadores",
  },
];

export default function PaquetesPage() {
  const [simulatedLoading, setSimulatedLoading] = useState(true);

  // 1.5 Seconds simulated load sequence for visual immersion
  useEffect(() => {
    const timer = setTimeout(() => setSimulatedLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (simulatedLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center py-20 gap-4 transition-all duration-1000">
        <div className="w-10 h-10 border-3 border-accent-mint border-t-transparent rounded-full animate-spin shadow-neon-mint" />
        <span className="text-text-secondary font-mono text-sm uppercase tracking-widest animate-pulse">
          Analizando paquetes...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8 transition-all duration-1000">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Banner Section */}
        <div className="relative rounded-3xl overflow-hidden bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 md:p-12 shadow-lg flex flex-col justify-center min-h-[220px] transition-all duration-1000">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-mint/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-cyan/10 rounded-full blur-3xl pointer-events-none" />
          <h1 className="text-3xl md:text-5xl font-extrabold font-sans text-text-primary tracking-tight mb-2">
            PAQUETES <span className="text-accent-mint font-mono text-glow">TECNOLÓGICOS</span>
          </h1>
          <p className="text-text-secondary text-sm md:text-lg max-w-xl">
            Adquiere componentes seleccionados en conjunto y ahorra significativamente en tu nueva estación cyberpunk.
          </p>
        </div>

        {/* Bundles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bundles.map((bundle) => {
            const discountPercent = Math.round(
              ((bundle.originalPrice - bundle.promoPrice) / bundle.originalPrice) * 100
            );

            return (
              <div
                key={bundle.id}
                className={`relative flex flex-col justify-between rounded-3xl bg-bg-secondary/60 backdrop-blur-md border border-border-subtle p-6 transition-all duration-300 hover:scale-[1.02] hover:border-border-neon shadow-lg ${bundle.shadow}`}
              >
                {/* Upper Badge */}
                <span className={`absolute top-4 left-4 z-10 text-[9px] font-extrabold uppercase tracking-widest px-3 py-1 text-white rounded-full bg-linear-to-r ${bundle.gradient}`}>
                  {bundle.badge}
                </span>

                <div className="space-y-6 pt-4">
                  {/* Name and desc */}
                  <div>
                    <h2 className="text-xl font-extrabold text-text-primary mb-2 tracking-tight">
                      {bundle.name}
                    </h2>
                    <p className="text-xs text-text-secondary leading-relaxed font-medium">
                      {bundle.description}
                    </p>
                  </div>

                  {/* List of items */}
                  <div className="space-y-3 bg-bg-primary/80 border border-border-subtle/80 rounded-2xl p-4 shadow-inner">
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest flex items-center gap-1.5 border-b border-border-subtle/30 pb-2 mb-1">
                      <Layers size={12} className="text-accent-cyan" />
                      Componentes Incluidos
                    </span>
                    {bundle.items.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-text-primary font-semibold">
                        <Cpu size={14} className="text-accent-mint shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  {/* Warranties */}
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-text-secondary">
                    <ShieldCheck size={14} className="text-success" />
                    <span>Garantía extendida de 2 Años incluida</span>
                  </div>
                </div>

                {/* Price block & Action button */}
                <div className="mt-8 pt-4 border-t border-border-subtle/50 flex items-center justify-between gap-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-text-secondary line-through font-mono">
                      ${bundle.originalPrice}
                    </span>
                    <span className="text-2xl font-black text-text-primary font-mono tracking-tight flex items-baseline gap-1">
                      ${bundle.promoPrice}
                      <span className="text-[10px] text-accent-magenta font-extrabold ml-1">-{discountPercent}%</span>
                    </span>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2.5 bg-bg-primary hover:bg-accent-mint hover:text-bg-primary border border-border-subtle hover:border-accent-mint hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all duration-300 rounded-xl text-xs font-bold uppercase tracking-wider text-text-primary cursor-pointer group">
                    Comprar Pack
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}

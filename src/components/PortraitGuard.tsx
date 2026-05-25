"use client";

import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function PortraitGuard() {
  const [isLandscape, setIsLandscape] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkOrientation = () => {
      const mobile = window.innerWidth < 768; // md breakpoint
      const landscape = window.innerWidth > window.innerHeight;
      setIsMobile(mobile);
      setIsLandscape(mobile && landscape);
    };

    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);

    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, []);

  if (!isMobile || !isLandscape) return null;

  return (
    <div className="fixed inset-0 z-9999 bg-bg-primary flex flex-col items-center justify-center gap-6 p-8 text-center">
      <RotateCcw size={64} className="text-accent-mint animate-spin" />
      <h2 className="text-2xl font-bold font-mono text-text-primary glow-text-mint">
        Gira tu dispositivo
      </h2>
      <p className="text-text-secondary text-sm max-w-xs">
        Para una mejor experiencia, por favor utiliza tu teléfono en posición vertical.
      </p>
    </div>
  );
}
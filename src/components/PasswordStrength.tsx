"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

interface Criteria {
  id: string;
  labelEs: string;
  labelEn: string;
  regex: RegExp;
}

const CRITERIA_LIST: Criteria[] = [
  { id: "length", labelEs: "Mínimo 8 caracteres", labelEn: "At least 8 characters", regex: /^.{8,}$/ },
  { id: "uppercase", labelEs: "Al menos una mayúscula", labelEn: "At least one uppercase letter", regex: /[A-Z]/ },
  { id: "number", labelEs: "Al menos un número", labelEn: "At least one number", regex: /[0-9]/ },
  { id: "special", labelEs: "Al menos un carácter especial (@$!%*?&)", labelEn: "At least one special character (@$!%*?&)", regex: /[@$!%*?&]/ },
];

export default function PasswordStrength({ password, locale = "es" }: { password: string; locale?: string }) {
  const [metCriteria, setMetCriteria] = useState<string[]>([]);
  const isEn = locale === "en";

  useEffect(() => {
    const met = CRITERIA_LIST.filter((c) => c.regex.test(password)).map((c) => c.id);
    setMetCriteria(met);
  }, [password]);

  if (!password) return null;

  const score = metCriteria.length;
  let strengthLabelEs = "Muy débil";
  let strengthLabelEn = "Very weak";
  let barColor = "bg-error";
  let progressWidth = "w-1/4";

  if (score === 2) {
    strengthLabelEs = "Débil";
    strengthLabelEn = "Weak";
    barColor = "bg-accent-magenta";
    progressWidth = "w-2/4";
  } else if (score === 3) {
    strengthLabelEs = "Media";
    strengthLabelEn = "Medium";
    barColor = "bg-accent-cyan";
    progressWidth = "w-3/4";
  } else if (score === 4) {
    strengthLabelEs = "Fuerte";
    strengthLabelEn = "Strong";
    barColor = "bg-accent-mint";
    progressWidth = "w-full";
  }

  return (
    <div className="space-y-2 mt-2 p-3 bg-bg-primary/50 rounded-lg border border-border-subtle/50 animate-in fade-in duration-300">
      <div className="flex justify-between items-center text-xs">
        <span className="text-text-secondary">
          {isEn ? "Password Strength:" : "Fortaleza de contraseña:"}
        </span>
        <span className={`font-bold ${barColor.replace("bg-", "text-")}`}>
          {isEn ? strengthLabelEn : strengthLabelEs}
        </span>
      </div>
      
      {/* Strength Bar */}
      <div className="w-full bg-bg-secondary rounded-full h-1.5 overflow-hidden">
        <div className={`h-full transition-all duration-300 ${barColor} ${progressWidth}`} />
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {CRITERIA_LIST.map((criteria) => {
          const isMet = metCriteria.includes(criteria.id);
          return (
            <div key={criteria.id} className="flex items-center gap-1.5 text-[10px]">
              {isMet ? (
                <Check size={10} className="text-accent-mint" />
              ) : (
                <X size={10} className="text-error" />
              )}
              <span className={isMet ? "text-accent-mint font-medium" : "text-text-secondary"}>
                {isEn ? criteria.labelEn : criteria.labelEs}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

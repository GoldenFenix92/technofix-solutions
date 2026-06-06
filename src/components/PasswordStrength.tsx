"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, X } from "lucide-react";

const CRITERIA_KEYS = [
  { id: "length", key: "minChars", regex: /^.{8,}$/ },
  { id: "uppercase", key: "uppercase", regex: /[A-Z]/ },
  { id: "number", key: "number", regex: /[0-9]/ },
  { id: "special", key: "special", regex: /[@\$!%*?&]/ },
];

export default function PasswordStrength({ password }: { password: string; locale?: string }) {
  const t = useTranslations("passwordStrength");
  const [metCriteria, setMetCriteria] = useState<string[]>([]);

  useEffect(() => {
    const met = CRITERIA_KEYS.filter((c) => c.regex.test(password)).map((c) => c.id);
    setMetCriteria(met);
  }, [password]);

  if (!password) return null;

  const score = metCriteria.length;
  let strengthLabelKey = "veryWeak";
  let barColor = "bg-error";
  let progressWidth = "w-1/4";

  if (score === 2) {
    strengthLabelKey = "weak";
    barColor = "bg-accent-magenta";
    progressWidth = "w-2/4";
  } else if (score === 3) {
    strengthLabelKey = "medium";
    barColor = "bg-accent-cyan";
    progressWidth = "w-3/4";
  } else if (score === 4) {
    strengthLabelKey = "strong";
    barColor = "bg-accent-mint";
    progressWidth = "w-full";
  }

  return (
    <div className="space-y-2 mt-2 p-3 bg-bg-primary/50 rounded-lg border border-border-subtle/50 animate-in fade-in duration-300">
      <div className="flex justify-between items-center text-xs">
        <span className="text-text-secondary">{t("label")}</span>
        <span className="font-bold">{t(strengthLabelKey)}</span>
      </div>
      
      {/* Strength Bar */}
      <div className="w-full bg-bg-secondary rounded-full h-1.5 overflow-hidden">
        <div className={`h-full transition-all duration-300 ${progressWidth}`} />
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
        {CRITERIA_KEYS.map((criteria) => {
          const isMet = metCriteria.includes(criteria.id);
          return (
            <div key={criteria.id} className="flex items-center gap-1.5 text-[10px]">
              {isMet ? (
                <Check size={10} className="text-accent-mint" />
              ) : (
                <X size={10} className="text-error" />
              )}
              <span className={isMet ? "text-accent-mint font-medium" : "text-text-secondary"}>
                {t(criteria.key)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

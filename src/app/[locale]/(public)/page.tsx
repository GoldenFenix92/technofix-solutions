import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";

export default function Home() {
  const t = useTranslations("hero");
  return (
    <main className="max-w-5xl mx-auto px-4 py-20 text-center">
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-mono text-accent-mint drop-shadow-[0_0_15px_var(--accent-mint-glow)]">
        {t("title")}
      </h1>
      <p className="mt-6 text-lg sm:text-xl text-text-secondary mx-auto max-w-2xl">
        {t("subtitle")}
      </p>
      <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          href="/productos"
          className="rounded-lg bg-accent-mint px-6 py-3 font-semibold text-bg-primary transition-all hover:shadow-neon-mint hover:scale-105"
        >
          {t("explore")}
        </Link>
        <Link
          href="/cupones"
          className="rounded-lg border border-accent-mint px-6 py-3 font-semibold text-accent-mint hover:bg-accent-mint/10 transition-all"
        >
          {t("viewCoupons")}
        </Link>
      </div>
    </main>
  );
}
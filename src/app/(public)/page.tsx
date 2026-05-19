import Link from "next/link";

export default function Home() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-20 text-center md:text-left transition-all duration-1000">
      <h1 className="text-4xl md:text-6xl font-bold font-mono text-accent-mint filter-glow-mint transition-all duration-1000">
        TechnoFix Solutions
      </h1>
      <p className="mt-6 text-xl text-text-secondary max-w-2xl transition-all duration-1000">
        Tu tienda cyberpunk de tecnología. Cupones, paquetes y el estilo que mereces.
      </p>
      <div className="mt-10 flex gap-4 justify-center md:justify-start transition-all duration-1000">
        <Link
          href="/productos"
          className="rounded-lg bg-accent-mint px-6 py-3 font-semibold text-bg-primary transition-all hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 duration-300"
        >
          Explorar productos
        </Link>
        <Link
          href="/cupones"
          className="rounded-lg border border-accent-mint px-6 py-3 font-semibold text-accent-mint hover:bg-accent-mint/10 transition-all duration-300"
        >
          Ver cupones
        </Link>
      </div>
    </main>
  );
}
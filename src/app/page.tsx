import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-20 text-center md:text-left">
        <h1 className="text-4xl md:text-6xl font-bold font-mono text-accent-mint drop-shadow-[0_0_15px_var(--accent-mint-glow)]">
          TechnoFix Solutions
        </h1>
        <p className="mt-6 text-xl text-text-secondary max-w-2xl">
          Tu tienda cyberpunk de tecnología. Cupones, paquetes y el estilo que mereces.
        </p>
        <div className="mt-10 flex gap-4 justify-center md:justify-start">
          <Link
            href="/productos"
            className="rounded-lg bg-accent-mint px-6 py-3 font-semibold text-bg-primary transition-all hover:shadow-neon-mint hover:scale-105"
          >
            Explorar productos
          </Link>
          <Link
            href="/cupones"
            className="rounded-lg border border-accent-mint px-6 py-3 font-semibold text-accent-mint hover:bg-accent-mint/10 transition-all"
          >
            Ver cupones
          </Link>
        </div>
      </main>
    </>
  );
}
"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ShieldCheck, Truck, ShoppingCart, ArrowLeft, CreditCard, Tag } from "lucide-react";
import Link from "next/link";

export default function CheckoutPage() {
  const { items, couponCode, couponId, discount, getTotal, clearCart } = useCartStore();
  const { user } = useAuth();
  const router = useRouter();
  
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    city: "",
    zip: "",
    phone: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const total = getTotal();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("Debes iniciar sesión");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            product_id: i.product_id,
            quantity: i.quantity,
            price: i.price,
          })),
          total,
          shipping_address: form,
          coupon_id: couponCode ? couponId : null,
        }),
      });

      if (res.ok) {
        clearCart();
        router.push("/perfil?success=1");
      } else {
        const data = await res.json();
        setError(data.error || "Error al crear la orden");
      }
    } catch (err) {
      setError("Error de red al procesar tu solicitud.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-primary font-mono text-accent-mint">
        Cargando Checkout...
      </div>
    );
  }

  if (items.length === 0 && !loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
        <div className="max-w-md bg-bg-secondary/40 backdrop-blur-md border border-border-subtle p-8 rounded-3xl shadow-lg">
          <ShoppingCart size={48} className="text-text-secondary/40 mx-auto mb-4 stroke-[1.5]" />
          <h1 className="text-2xl font-bold font-mono text-accent-mint mb-2">Tu Carrito está vacío</h1>
          <p className="text-text-secondary text-sm mb-6">
            Agrega productos a tu carrito antes de proceder al checkout.
          </p>
          <Link
            href="/productos"
            className="inline-flex items-center justify-center px-6 py-3 bg-accent-mint text-bg-primary font-extrabold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-105 active:scale-95 transition-all text-sm cursor-pointer"
          >
            Ver Productos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Back link */}
        <div>
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-text-secondary hover:text-accent-mint transition-colors text-sm font-semibold uppercase tracking-wider group cursor-pointer"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Volver
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Checkout Form */}
          <div className="lg:col-span-7 bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-text-primary tracking-tight">Datos de Envío</h1>
              <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold mt-1">Completa la información para tu pedido</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Nombre Completo</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Dirección de Entrega</label>
                <input
                  type="text"
                  placeholder="Av. Siempreviva 742"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Ciudad</label>
                  <input
                    type="text"
                    placeholder="Springfield"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Código Postal</label>
                  <input
                    type="text"
                    placeholder="12345"
                    required
                    value={form.zip}
                    onChange={(e) => setForm({ ...form, zip: e.target.value })}
                    className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Teléfono de Contacto</label>
                <input
                  type="tel"
                  placeholder="+56 9 1234 5678"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-bg-secondary/50 border-b-2 border-border-subtle focus:border-accent-mint outline-none py-3 px-4 rounded-t-lg text-text-primary placeholder:text-text-secondary transition-colors"
                />
              </div>

              {error && (
                <div className="text-sm text-error bg-error/10 px-4 py-2.5 rounded-xl font-semibold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-2 py-4 bg-accent-mint text-bg-primary font-bold uppercase tracking-wider rounded-xl hover:shadow-[0_0_15px_var(--accent-mint-glow)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard size={18} />
                {loading ? "Procesando..." : "Confirmar Pedido"}
              </button>
            </form>
          </div>

          {/* Cart Summary */}
          <div className="lg:col-span-5 bg-bg-secondary/40 backdrop-blur-md border border-border-subtle rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div>
              <h2 className="text-xl font-bold text-text-primary tracking-tight">Resumen de Compra</h2>
              <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold mt-1">Detalle de los productos</p>
            </div>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.product_id} className="flex items-center gap-3 bg-bg-secondary/30 p-2.5 rounded-xl border border-border-subtle/50">
                  <div className="relative w-12 h-12 shrink-0 bg-bg-primary rounded-lg overflow-hidden border border-border-subtle">
                    <img src={item.image_url || "/images/placeholder-product.svg"} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-text-primary text-xs line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-text-secondary font-mono mt-0.5">Cant: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold font-mono text-accent-mint shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border-subtle/50 pt-4 space-y-2 font-mono text-xs">
              <div className="flex justify-between text-text-secondary">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              
              {couponCode && (
                <div className="flex justify-between text-accent-cyan items-center">
                  <div className="flex items-center gap-1.5">
                    <Tag size={12} />
                    <span>Cupón:</span>
                    <span className="bg-accent-cyan/10 px-1 py-0.5 rounded font-bold uppercase">{couponCode}</span>
                  </div>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-bold text-text-primary border-t border-border-subtle/30 pt-2 mt-2">
                <span>Total</span>
                <span className="text-accent-mint text-lg">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-bg-primary/40 border border-border-subtle/30 rounded-2xl p-4 space-y-3.5 text-xs text-text-secondary">
              <div className="flex gap-2.5">
                <Truck size={16} className="text-accent-cyan shrink-0" />
                <p>Despacho a todo el país. La entrega se realiza de 3 a 5 días hábiles.</p>
              </div>
              <div className="flex gap-2.5">
                <ShieldCheck size={16} className="text-accent-cyan shrink-0" />
                <p>Tu compra está protegida con seguridad SSL cifrada de extremo a extremo.</p>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";
import { ShieldCheck, Truck, Globe, MapPin, Phone } from "lucide-react";
import FormField from "@/components/admin/FormField";
import { useTranslations } from "next-intl";

export default function CheckoutPage() {
  const t = useTranslations("checkout");
  const { items, getTotal, discount, clearCart } = useCartStore();
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();

  const [serviceType, setServiceType] = useState<"remote" | "local">("remote");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState({
    street: "",
    extNumber: "",
    intNumber: "",
    neighborhood: "",
    zip: "",
  });
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = getTotal();

  useEffect(() => {
    if (items.length === 0) {
      addToast(t("emptyCart"), "info");
      router.push("/productos");
    }
  }, [items, router, addToast, t]);

  if (items.length === 0) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactPhone.length !== 10) {
      addToast(t("phoneDigits", { digits: 10 }), "error");
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        user_id: user?.id || null,
        items,
        subtotal,
        discount,
        total,
        service_type: serviceType,
        contact_phone: contactPhone,
        shipping_address: serviceType === "local" ? address : null,
        status: "pending",
      };

      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (res.ok) {
        addToast(t("orderSuccess"), "success");
        clearCart();
        router.push(`/checkout/success?orderId=${data.orderId}`);
      } else {
        addToast(data.error || t("orderError"), "error");
      }
    } catch {
      addToast(t("orderError"), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-mint/5 rounded-full blur-3xl pointer-events-none" />

        {/* Formulario Izquierdo */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-bg-secondary/20 backdrop-blur-md border border-border-subtle rounded-2xl p-6 shadow-xl">
            <h1 className="text-xl font-bold font-mono text-accent-mint uppercase tracking-wider mb-6 pb-2 border-b border-border-subtle/50">
              {t("title")}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Tipo de Servicio */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-accent-mint" />
                  {t("serviceType")}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setServiceType("remote")}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                      serviceType === "remote"
                        ? "bg-accent-mint/10 border-accent-mint shadow-[0_0_15px_rgba(5,250,178,0.1)]"
                        : "bg-bg-primary/40 border-border-subtle hover:border-border-subtle/80"
                    }`}
                  >
                    <Globe size={20} className={serviceType === "remote" ? "text-accent-mint" : "text-text-secondary"} />
                    <div>
                      <h3 className="text-sm font-bold text-text-primary uppercase tracking-wide">{t("remote")}</h3>
                      <p className="text-xs text-text-secondary mt-0.5">{t("remoteDesc")}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServiceType("local")}
                    className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                      serviceType === "local"
                        ? "bg-accent-mint/10 border-accent-mint shadow-[0_0_15px_rgba(5,250,178,0.1)]"
                        : "bg-bg-primary/40 border-border-subtle hover:border-border-subtle/80"
                    }`}
                  >
                    <Truck size={20} className={serviceType === "local" ? "text-accent-mint" : "text-text-secondary"} />
                    <div>
                      <h3 className="text-sm font-bold text-text-primary uppercase tracking-wide">{t("local")}</h3>
                      <p className="text-xs text-text-secondary mt-0.5">{t("localDesc")}</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Teléfono de Contacto */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <Phone size={14} className="text-accent-cyan" />
                  {t("contactPhone")}
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder={`10 ${t("digits")}`}
                  className="w-full bg-bg-primary/60 border border-border-subtle rounded-xl px-4 py-2.5 text-sm font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-mint/50 transition-all"
                />
                {serviceType === "local" && (
                  <p className="text-[10px] text-accent-magenta font-semibold mt-1">
                    {t("localWarning")}
                  </p>
                )}
              </div>

              {/* Dirección de Envío (solo local) */}
              {serviceType === "local" && (
                <div className="space-y-4 pt-2 border-t border-border-subtle/30 animate-fade-in">
                  <h3 className="text-xs font-bold text-text-secondary uppercase tracking-widest flex items-center gap-1.5">
                    <MapPin size={14} className="text-accent-magenta" />
                    {t("address")}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <FormField
                        label={t("street")}
                        name="street"
                        required
                        value={address.street}
                        onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      />
                    </div>
                    <div>
                      <FormField
                        label={t("extNumber")}
                        name="extNumber"
                        required
                        value={address.extNumber}
                        onChange={(e) => setAddress({ ...address, extNumber: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <FormField
                        label={t("intNumber")}
                        name="intNumber"
                        value={address.intNumber}
                        onChange={(e) => setAddress({ ...address, intNumber: e.target.value })}
                      />
                    </div>
                    <div>
                      <FormField
                        label={t("neighborhood")}
                        name="neighborhood"
                        required
                        value={address.neighborhood}
                        onChange={(e) => setAddress({ ...address, neighborhood: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-1 block">
                        {t("zip")} *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        value={address.zip}
                        onChange={(e) => setAddress({ ...address, zip: e.target.value.replace(/\D/g, "") })}
                        className="w-full bg-bg-primary/60 border border-border-subtle rounded-xl px-4 py-2.5 text-sm font-mono text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-mint/50 transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => router.push("/productos")}
                  className="flex-1 bg-bg-secondary text-text-secondary hover:bg-bg-elevated font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer text-center"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-accent-mint text-bg-primary font-bold py-3 rounded-xl text-xs uppercase tracking-wider hover:shadow-[0_0_15px_var(--accent-mint-glow)] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? t("processing") : t("confirm")}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Resumen de Pedido Derecho */}
        <div className="lg:col-span-5">
          <div className="bg-bg-secondary/40 backdrop-blur-md border border-border-subtle rounded-2xl p-6 shadow-xl sticky top-24 space-y-4">
            <h2 className="text-sm font-bold font-mono text-text-primary uppercase tracking-widest pb-2 border-b border-border-subtle/50">
              {t("orderSummary")}
            </h2>

            <div className="divide-y divide-border-subtle/30 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={`${item.product_id}-${item.isBundle ? "b" : "p"}`} className="flex justify-between items-center py-2.5 text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-text-primary truncate">{item.name}</p>
                    <p className="text-[10px] text-text-secondary font-mono mt-0.5">x{item.quantity}</p>
                  </div>
                  <span className="font-mono font-bold text-text-primary shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-border-subtle/50 pt-3 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-text-secondary">
                <span>{t("subtotal")}</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-accent-cyan font-bold">
                  <span>{t("discount")}</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-text-primary border-t border-border-subtle/30 pt-2.5 mt-2">
                <span>{t("total")}</span>
                <span className="text-accent-mint">${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
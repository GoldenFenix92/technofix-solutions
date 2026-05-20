"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { Trash2, Shield, Globe, Home } from "lucide-react";

const countryCodes = [
  { code: "+52", country: "México", maxDigits: 10 },
  { code: "+1", country: "Estados Unidos", maxDigits: 10 },
  { code: "+34", country: "España", maxDigits: 9 },
  { code: "+54", country: "Argentina", maxDigits: 10 },
  { code: "+57", country: "Colombia", maxDigits: 10 },
  { code: "+56", country: "Chile", maxDigits: 9 },
  { code: "+51", country: "Perú", maxDigits: 9 },
  { code: "+58", country: "Venezuela", maxDigits: 10 },
  { code: "+593", country: "Ecuador", maxDigits: 9 },
  { code: "+506", country: "Costa Rica", maxDigits: 8 },
  { code: "+507", country: "Panamá", maxDigits: 8 },
  { code: "+503", country: "El Salvador", maxDigits: 8 },
  { code: "+502", country: "Guatemala", maxDigits: 8 },
  { code: "+504", country: "Honduras", maxDigits: 8 },
  { code: "+505", country: "Nicaragua", maxDigits: 8 },
  { code: "+591", country: "Bolivia", maxDigits: 8 },
  { code: "+595", country: "Paraguay", maxDigits: 9 },
  { code: "+598", country: "Uruguay", maxDigits: 8 },
  { code: "+55", country: "Brasil", maxDigits: 11 },
  { code: "+49", country: "Alemania", maxDigits: 11 },
  { code: "+33", country: "Francia", maxDigits: 9 },
  { code: "+39", country: "Italia", maxDigits: 10 },
  { code: "+44", country: "Reino Unido", maxDigits: 10 },
  { code: "+81", country: "Japón", maxDigits: 10 },
  { code: "+86", country: "China", maxDigits: 11 },
  { code: "+91", country: "India", maxDigits: 10 },
  { code: "+61", country: "Australia", maxDigits: 9 },
  { code: "+7", country: "Rusia", maxDigits: 10 },
  { code: "+82", country: "Corea del Sur", maxDigits: 10 },
];

const mexicanStates = [
  "Aguascalientes", "Baja California", "Baja California Sur", "Campeche", "Chiapas",
  "Chihuahua", "Ciudad de México", "Coahuila", "Colima", "Durango", "Estado de México",
  "Guanajuato", "Guerrero", "Hidalgo", "Jalisco", "Michoacán", "Morelos", "Nayarit",
  "Nuevo León", "Oaxaca", "Puebla", "Querétaro", "Quintana Roo", "San Luis Potosí",
  "Sinaloa", "Sonora", "Tabasco", "Tamaulipas", "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas"
];

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, getTotal, discount, couponCode, couponId, clearCart } = useCartStore();
  const { addToast } = useToast();
  const router = useRouter();

  const total = getTotal();

  const [serviceType, setServiceType] = useState<"remote" | "local">("remote");
  const [countryCode, setCountryCode] = useState("+52");
  const [phone, setPhone] = useState("");
  const [calle, setCalle] = useState("");
  const [numExt, setNumExt] = useState("");
  const [numInt, setNumInt] = useState("");
  const [colonia, setColonia] = useState("");
  const [zip, setZip] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedCountry = countryCodes.find(c => c.code === countryCode);
  const maxDigits = selectedCountry?.maxDigits || 10;
  const isMexico = countryCode === "+52";

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/checkout");
    }
  }, [user, authLoading, router]);



  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= maxDigits) {
      setPhone(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      addToast("El carrito está vacío", "error");
      return;
    }

    if (phone.length < maxDigits) {
      addToast(`El teléfono debe tener ${maxDigits} dígitos`, "warning");
      return;
    }



    setSubmitting(true);

    const orderData = {
      items: items.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      })),
      shipping_address: {
        address: `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`,
        city: "Villahermosa",
        state: "Tabasco",
        zip,
        country: selectedCountry?.country || "",
        phone: `${countryCode}${phone}`,
        service_type: serviceType,
      },
      coupon_id: couponId || null,
      total: total,
    };

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });

    if (res.ok) {
      clearCart();
      addToast("¡Pedido realizado con éxito!", "success");
      router.push("/perfil?success=1");
    } else {
      const data = await res.json();
      addToast(data.error || "Error al procesar el pedido", "error");
    }
    setSubmitting(false);
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-secondary">Cargando...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-mono text-text-primary glow-text-mint mb-8">
        Checkout
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Columna de datos de envío */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tipo de servicio */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Shield size={20} className="text-accent-mint" />
                Tipo de servicio
              </h2>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setServiceType("remote")}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    serviceType === "remote"
                      ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_15px_var(--accent-mint-glow)]"
                      : "border-border-subtle hover:border-accent-cyan"
                  }`}
                >
                  <Globe size={24} className="mx-auto mb-2 text-accent-cyan" />
                  <p className="font-medium text-text-primary text-sm">Servicio Remoto</p>
                  <p className="text-text-secondary text-xs mt-1">Disponible en todo el mundo</p>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceType("local")}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    serviceType === "local"
                      ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_15px_var(--accent-mint-glow)]"
                      : "border-border-subtle hover:border-accent-cyan"
                  }`}
                >
                  <Home size={24} className="mx-auto mb-2 text-accent-magenta" />
                  <p className="font-medium text-text-primary text-sm">A Domicilio</p>
                  <p className="text-text-secondary text-xs mt-1">Solo Villahermosa, Tabasco</p>
                </button>
              </div>
            </div>

            {/* Teléfono */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4">
                Teléfono de contacto
              </h2>
              <div className="flex gap-3">
                <select
                  value={countryCode}
                  onChange={(e) => {
                    setCountryCode(e.target.value);
                    setPhone("");
                  }}
                  className="bg-bg-primary border border-border-subtle rounded-xl px-3 py-3 text-text-primary outline-none focus:border-accent-mint cursor-pointer"
                >
                  {countryCodes.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.country} ({c.code})
                    </option>
                  ))}
                </select>
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-sm">
                    {countryCode}
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder={`${maxDigits} dígitos`}
                    className="w-full bg-bg-primary border border-border-subtle rounded-xl pl-16 pr-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                    required
                  />
                </div>
              </div>
              {serviceType === "local" && (
                <p className="text-xs text-accent-magenta mt-2 font-semibold">
                  * Servicio a domicilio solo disponible en Villahermosa, Tabasco.
                </p>
              )}
            </div>

            {/* Dirección de envío (solo para domicilio) */}
            {serviceType === "local" && (
              <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle animate-in fade-in zoom-in duration-300">
                <h2 className="text-lg font-semibold text-text-primary mb-4">
                  Dirección de envío
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm text-text-secondary mb-1">Calle</label>
                      <input
                        type="text"
                        value={calle}
                        onChange={(e) => setCalle(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">Nº Exterior</label>
                      <input
                        type="text"
                        value={numExt}
                        onChange={(e) => setNumExt(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">Nº Interior (Opcional)</label>
                      <input
                        type="text"
                        value={numInt}
                        onChange={(e) => setNumInt(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">Colonia</label>
                      <input
                        type="text"
                        value={colonia}
                        onChange={(e) => setColonia(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">Código Postal</label>
                      <input
                        type="text"
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Resumen del carrito */}
          <div className="lg:col-span-1">
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle sticky top-24">
              <h2 className="text-lg font-semibold text-text-primary mb-4">
                Resumen del pedido
              </h2>

              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
                {items.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-3">
                    <img
                      src={item.image_url || "/images/placeholder-product.svg"}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-lg border border-border-subtle"
                    />
                    <div className="flex-1">
                      <p className="text-sm text-text-primary line-clamp-1 font-semibold">{item.name}</p>
                      <p className="text-xs text-text-secondary">
                        {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-text-primary font-mono text-accent-mint">
                      ${(item.quantity * item.price).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border-subtle pt-4 space-y-2">
                <div className="flex justify-between text-sm text-text-secondary font-mono">
                  <span>Subtotal</span>
                  <span>
                    ${items.reduce((sum, i) => sum + i.quantity * i.price, 0).toFixed(2)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-accent-cyan font-mono font-bold">
                    <span>Descuento {couponCode && `(${couponCode})`}</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-text-primary pt-3 mt-3 border-t border-border-subtle/50 font-mono">
                  <span>Total</span>
                  <span className="text-accent-mint text-xl drop-shadow-[0_0_5px_var(--accent-mint-glow)]">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  clearCart();
                  addToast("Pedido cancelado", "info");
                  router.push("/productos");
                }}
                className="w-full mt-6 py-3 border border-error text-error font-medium rounded-xl hover:bg-error/10 transition-all cursor-pointer"
              >
                Cancelar pedido
              </button>
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full mt-3 py-4 bg-accent-mint text-bg-primary font-extrabold uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                {submitting ? "Procesando..." : "Confirmar pedido"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

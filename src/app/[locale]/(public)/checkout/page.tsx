"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { Shield, Globe, Home, CreditCard, Banknote } from "lucide-react";
import { useTranslations } from "next-intl";
import AppointmentPicker from "@/components/AppointmentPicker";
import { generateTicketText, getWhatsAppLink, getEmailLink } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/client";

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

export default function CheckoutPage() {
  const t = useTranslations("checkout");
  const { user, loading: authLoading } = useAuth();
  const { items, getTotal, discount, couponCode, couponId, clearCart } = useCartStore();
  const { addToast } = useToast();
  const { theme } = useTheme();
  const router = useRouter();
  const supabase = createClient();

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

  const [appointmentSlotId, setAppointmentSlotId] = useState<number | null>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [notificationMethod, setNotificationMethod] = useState<"whatsapp" | "email">("email");
  const [notificationContact, setNotificationContact] = useState("");

  const [paymentSettings, setPaymentSettings] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "cash">("transfer");

  const selectedCountry = countryCodes.find((c) => c.code === countryCode) || countryCodes[0];
  const maxDigits = selectedCountry.maxDigits;

  // Precargar teléfono y email
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("phone")
        .eq("id", user.id)
        .single();
      if (data?.phone) {
        const digits = data.phone.replace(/\D/g, "");
        setPhone(digits.length > 10 ? digits.slice(-10) : digits);
      }
      setNotificationContact(user.email || "");
    };
    const fetchPayment = async () => {
      const res = await fetch("/api/admin/payment-settings");
      if (res.ok) setPaymentSettings(await res.json());
    };
    fetchProfile();
    fetchPayment();
  }, [user, supabase]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login?redirect=/checkout");
    }
  }, [user, authLoading, router]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= maxDigits) setPhone(value);
  };

  const switchNotificationMethod = (method: "email" | "whatsapp") => {
    setNotificationMethod(method);
    setNotificationContact("");
  };

  const validateFields = (): string | null => {
    if (items.length === 0) return t("emptyCart");
    if (phone.length < maxDigits) return t("phoneDigits", { digits: maxDigits });
    if (serviceType === "local") {
      if (!calle) return "La calle es obligatoria";
      if (!numExt) return "El número exterior es obligatorio";
      if (!colonia) return "La colonia es obligatoria";
      if (!zip) return "El código postal es obligatorio";
    }
    if (!appointmentDate) return "Debes seleccionar una fecha y hora para la cita";
    if (!appointmentTime) return "Debes seleccionar un horario";
    if (!paymentMethod) return "Selecciona un método de pago";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errorMsg = validateFields();
    if (errorMsg) {
      addToast(errorMsg, "warning");
      return;
    }

    setSubmitting(true);

    const orderData = {
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      })),
      shipping_address: {
        address: `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`,
        city: "Villahermosa",
        state: "Tabasco",
        zip,
        country: selectedCountry.country,
        phone: `${countryCode}${phone}`,
        service_type: serviceType,
      },
      coupon_id: couponId || null,
      total: total,
      appointment_slot_id: appointmentSlotId,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      payment_method: paymentMethod,
    };

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });

    if (res.ok) {
      const createdOrder = await res.json();
      clearCart();

      const ticketText = generateTicketText(
        { id: createdOrder.id, total, coupon_id: couponId },
        items,
        orderData.shipping_address
      );

      window.open(getWhatsAppLink("529935180334", ticketText), "_blank");

      if (notificationMethod === "whatsapp") {
        window.open(getWhatsAppLink(notificationContact.replace(/\D/g, ""), ticketText), "_blank");
      } else if (notificationContact) {
        const emailLink = getEmailLink(notificationContact, "Comprobante TechnoFix", ticketText);
        window.open(emailLink, "_blank");
      }

      addToast(t("orderSuccess"), "success");
      router.push("/perfil?success=1");
    } else {
      const data = await res.json();
      addToast(data.error || t("orderError"), "error");
    }
    setSubmitting(false);
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-text-secondary">{t("loading")}</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold font-mono text-text-primary glow-text-mint mb-8">
        {t("title")}
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Tipo de servicio */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Shield size={20} className="text-accent-mint" />
                {t("serviceType")}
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
                  <p className="font-medium text-text-primary text-sm">{t("remote")}</p>
                  <p className="text-text-secondary text-xs mt-1">{t("remoteDesc")}</p>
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
                  <p className="font-medium text-text-primary text-sm">{t("local")}</p>
                  <p className="text-text-secondary text-xs mt-1">{t("localDesc")}</p>
                </button>
              </div>
            </div>

            {/* Teléfono */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4">
                {t("contactPhone")}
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
                    placeholder={`${maxDigits} ${t("digits")}`}
                    className="w-full bg-bg-primary border border-border-subtle rounded-xl pl-16 pr-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                    required
                  />
                </div>
              </div>
              {serviceType === "local" && (
                <p className="text-xs text-accent-magenta mt-2 font-semibold">
                  {t("localWarning")}
                </p>
              )}
            </div>

            {/* Dirección de envío (solo para domicilio) */}
            {serviceType === "local" && (
              <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle animate-in fade-in zoom-in duration-300">
                <h2 className="text-lg font-semibold text-text-primary mb-4">
                  {t("address")}
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm text-text-secondary mb-1">{t("street")}</label>
                      <input
                        type="text"
                        value={calle}
                        onChange={(e) => setCalle(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">{t("extNumber")}</label>
                      <input
                        type="text"
                        value={numExt}
                        onChange={(e) => setNumExt(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">{t("intNumber")}</label>
                      <input
                        type="text"
                        value={numInt}
                        onChange={(e) => setNumInt(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">{t("neighborhood")}</label>
                      <input
                        type="text"
                        value={colonia}
                        onChange={(e) => setColonia(e.target.value)}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">{t("zip")}</label>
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

            {/* Cita */}
            <AppointmentPicker
              selectedSlotId={appointmentSlotId}
              onSelect={(slotId, date, time) => {
                setAppointmentSlotId(slotId);
                setAppointmentDate(date);
                setAppointmentTime(time);
              }}
            />

            {/* Método de pago */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-accent-mint" />
                Método de pago
              </h2>
              {paymentSettings ? (
                <>
                  <div className="flex gap-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("transfer")}
                      className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                        paymentMethod === "transfer"
                          ? "border-accent-mint bg-accent-mint/10"
                          : "border-border-subtle"
                      }`}
                    >
                      <Banknote size={24} className="mx-auto mb-2 text-accent-mint" />
                      <p className="font-medium text-text-primary text-sm">Transferencia</p>
                      <p className="text-text-secondary text-xs mt-1">Mínimo {paymentSettings.min_percentage}%</p>
                    </button>
                    {paymentSettings.accept_cash && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cash")}
                        className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                          paymentMethod === "cash"
                            ? "border-accent-mint bg-accent-mint/10"
                            : "border-border-subtle"
                        }`}
                      >
                        <Banknote size={24} className="mx-auto mb-2 text-accent-magenta" />
                        <p className="font-medium text-text-primary text-sm">Efectivo</p>
                        <p className="text-text-secondary text-xs mt-1">50% anticipo</p>
                      </button>
                    )}
                  </div>
                  <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-1">
                    <p className="text-text-primary font-semibold">{paymentSettings.bank_name}</p>
                    <p className="text-text-secondary">Titular: {paymentSettings.account_holder}</p>
                    <p className="text-text-secondary">CLABE: {paymentSettings.interbank_key}</p>
                    <p className="text-accent-mint font-bold mt-2">
                      Debes transferir al menos el {paymentSettings.min_percentage}%: $
                      {(total * paymentSettings.min_percentage / 100).toFixed(2)}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-text-secondary text-sm">Cargando configuración de pago...</p>
              )}
            </div>

            {/* Notificaciones */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4">Recibir copia del pedido</h2>
              <div className="flex gap-4 mb-4">
                <button
                  type="button"
                  onClick={() => switchNotificationMethod("email")}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    notificationMethod === "email"
                      ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                      : "bg-bg-primary border border-border-subtle text-text-secondary"
                  }`}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => switchNotificationMethod("whatsapp")}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    notificationMethod === "whatsapp"
                      ? "bg-accent-mint text-bg-primary shadow-neon-mint"
                      : "bg-bg-primary border border-border-subtle text-text-secondary"
                  }`}
                >
                  WhatsApp
                </button>
              </div>
              <input
                type={notificationMethod === "email" ? "email" : "tel"}
                placeholder={notificationMethod === "email" ? "tu@email.com" : "+521234567890"}
                value={notificationContact}
                onChange={(e) => setNotificationContact(e.target.value)}
                className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
              />
            </div>
          </div>

          {/* Resumen del carrito */}
          <div className="lg:col-span-1">
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle sticky top-24">
              <h2 className="text-lg font-semibold text-text-primary mb-4">
                {t("orderSummary")}
              </h2>

              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-2 scrollbar-thin">
                {items.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-3">
                    <img
                      src={
                        !item.image_url ||
                        item.image_url === "/images/placeholder-product.png" ||
                        item.image_url === "/images/placeholder-product.svg"
                          ? theme === "dark"
                            ? "/images/placeholder-product-dark.jpg"
                            : "/images/placeholder-product-light.png"
                          : item.image_url
                      }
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
                  <span>{t("subtotal")}</span>
                  <span>
                    ${items.reduce((sum, i) => sum + i.quantity * i.price, 0).toFixed(2)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-accent-cyan font-mono font-bold">
                    <span>{t("discount")} {couponCode && `(${couponCode})`}</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-text-primary pt-3 mt-3 border-t border-border-subtle/50 font-mono">
                  <span>{t("total")}</span>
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
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full mt-3 py-4 bg-accent-mint text-bg-primary font-extrabold uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                {submitting ? t("processing") : t("confirm")}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
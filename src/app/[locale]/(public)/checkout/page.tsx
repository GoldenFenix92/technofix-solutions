"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { Shield, Globe, Home, CreditCard, Banknote, MessageSquare, Tag, X } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import AppointmentPicker from "@/components/AppointmentPicker";
import { getWhatsAppLink } from "@/lib/notifications";
import { renderItemsText } from "@/lib/order-items";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/formatPrice";
import Image from "next/image";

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
  const tr = useTranslations();
  const locale = useLocale();
  const { user, role, loading: authLoading } = useAuth();
  const { items, getTotal, discount, couponCode, couponId, clearCart, applyCoupon, removeCoupon, addItem } = useCartStore();
  const { addToast } = useToast();
  const { theme } = useTheme();
  const router = useRouter();
  const supabase = createClient();

  const total = getTotal();

  const [mounted, setMounted] = useState(false);
  const [serviceType, setServiceType] = useState<"remote" | "local">("remote");
  const [countryCode, setCountryCode] = useState("+52");
  const [phone, setPhone] = useState("");
  const [calle, setCalle] = useState("");
  const [numExt, setNumExt] = useState("");
  const [numInt, setNumInt] = useState("");
  const [colonia, setColonia] = useState("");
  const [zip, setZip] = useState("");
  const [comments, setComments] = useState(""); // NUEVO
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<number | null>(null);
  const [lastWhatsAppLink, setLastWhatsAppLink] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [appointmentSlotId, setAppointmentSlotId] = useState<number | null>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [paymentSettings, setPaymentSettings] = useState<any>(null);
  const [addingTestItem, setAddingTestItem] = useState(false);
  const [stripePaymentOption, setStripePaymentOption] = useState<"full" | "minimum">("full");
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "cash" | "paypal" | "mercadopago" | "stripe">("transfer");

  const selectedCountry = countryCodes.find((c) => c.code === countryCode) || countryCodes[0];
  const maxDigits = selectedCountry.maxDigits;

  const isFormValid = () => {
    if (!phone || phone.length < maxDigits) return false;
    if (!appointmentDate || !appointmentTime || !appointmentSlotId) return false;
    if (serviceType === "local") {
      if (!calle.trim()) return false;
      if (!colonia.trim()) return false;
      if (!numExt.trim()) return false;
      if (!zip.trim()) return false;
    }
    return true;
  };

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
    };
    const fetchPayment = async () => {
      const res = await fetch("/api/payment-settings");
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

  // Redirigir si el carrito está vacío (después de hidratación)
  // No redirigir si la orden se acaba de completar (modal de éxito visible)
  // Los admins pueden acceder aunque el carrito esté vacío (modo prueba)
  useEffect(() => {
    if (mounted && items.length === 0 && user && !showSuccess && role !== "admin") {
      router.push("/servicios");
    }
  }, [mounted, items, user, role, router, showSuccess]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= maxDigits) setPhone(value);
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    setZip(value);
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponError("");
    setCouponSuccess("");
    setCouponLoading(true);

    try {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), cartTotal: subtotal }),
      });
      const data = await res.json();

      if (!data.valid) {
        const errorMsg = data.error || t("couponInvalid");
        setCouponError(errorMsg);
        addToast(errorMsg, "error");
      } else {
        applyCoupon(
          couponInput.trim().toUpperCase(),
          data.discount,
          data.discountType,
          data.couponId
        );
        const successMsg = t("couponAppliedSuccess", { code: couponInput.trim().toUpperCase() });
        setCouponSuccess(successMsg);
        setCouponInput("");
        addToast(successMsg, "success");
      }
    } catch {
      setCouponError(t("couponError"));
      addToast(t("couponConnectionError"), "error");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setCouponSuccess("");
    setCouponError("");
    addToast(t("couponRemoved"), "info");
  };

  const handleAddTestItem = async () => {
    setAddingTestItem(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("id, slug, name_es, name_en, price, image_url")
        .eq("active", true)
        .limit(1)
        .single();
      if (error || !data) throw new Error("No hay productos activos");
      addItem({
        product_id: data.id,
        slug: data.slug,
        name: locale === "en" ? data.name_en : data.name_es,
        price: Number(data.price),
        quantity: 1,
        image_url: data.image_url,
      });
      addToast("Servicio de prueba añadido al carrito", "success");
    } catch {
      addToast(t("orderError"), "error");
    } finally {
      setAddingTestItem(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      addToast(t("emptyCart"), "error");
      return;
    }

    if (phone.length < maxDigits) {
      addToast(t("phoneDigits", { digits: maxDigits }), "warning");
      return;
    }

    setSubmitting(true);

    const minPct = paymentSettings?.min_percentage || 50;
    const rawMinDeposit = Math.round(total * (minPct / 100) * 100) / 100;
    const effectiveStripeAmount =
      paymentMethod === "stripe" && total > 0
        ? stripePaymentOption === "minimum" && rawMinDeposit >= 10
          ? rawMinDeposit
          : total
        : undefined;

    const orderData = {
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        selectedVariation: item.selectedVariation || null,
        isBundle: item.isBundle || false,
      })),
      shipping_address: {
        address: `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`,
        city: "Villahermosa",
        state: "Tabasco",
        zip,
        country: selectedCountry.country,
        phone: `${countryCode}${phone}`,
        service_type: serviceType,
        comments,
      },
      coupon_id: couponId || null,
      total: total,
      appointment_slot_id: appointmentSlotId,
      appointment_date: appointmentDate,
      appointment_time: appointmentTime,
      payment_method: paymentMethod,
      stripe_amount: effectiveStripeAmount,
      locale,
    };

    if (paymentMethod === "stripe" && total > 0) {
      if ((effectiveStripeAmount ?? total) < 10) {
        addToast("El monto mínimo para cobro con tarjeta en Stripe es de $10.00 MXN.", "warning");
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const { url } = await res.json();
        window.location.assign(url);
        return;
      } else {
        const data = await res.json();
        addToast(data.error || "Error al iniciar pago con Stripe", "error");
        setSubmitting(false);
        return;
      }
    }

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderData),
    });

    if (res.ok) {
      const createdOrder = await res.json();
      clearCart();

      const orderItems = createdOrder.order_items || [];
      const itemsText = renderItemsText(orderItems);
      const couponLine = couponId && couponCode
        ? `Cupón: ${couponCode} (-$${discount.toFixed(2)} MXN)`
        : "";
      const addressLine = serviceType === "remote"
        ? "SERVICIO REMOTO"
        : `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`;
      const commentsLine = comments ? `Comentarios: ${comments}` : "";
      const ticketText = `
TECHNOFIX SOLUTIONS - NUEVO PEDIDO
Pedido #${createdOrder.id}
Fecha: ${new Date().toLocaleDateString("es-MX")}
Cliente: ${user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Cliente"}
Teléfono: ${countryCode}${phone}
Dirección: ${addressLine}
Cita: ${appointmentDate ? new Date(appointmentDate + "T00:00:00").toLocaleDateString("es-MX") : "No especificada"} ${appointmentTime || ""}
${commentsLine}
-----------------------------------------------
${itemsText}
-----------------------------------------------
Total: $${total.toFixed(2)} MXN
${couponLine}
Estado: pendiente
Gracias por tu compra. TechnoFix Solutions.
      `.trim();
      const adminWhatsApp = getWhatsAppLink("529935180334", ticketText);
      setLastOrderId(createdOrder.id);
      setLastWhatsAppLink(adminWhatsApp);
      setShowSuccess(true);
    } else {
      const data = await res.json();
      addToast(data.error || t("orderError"), "error");
    }
    setSubmitting(false);
  };

  if (authLoading || !mounted) {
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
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

            {/* TeamViewer Info (Condicional para Servicio Remoto) */}
            {serviceType === "remote" && (
              <div className="rounded-2xl p-6 border border-accent-cyan/30 bg-accent-cyan/5 space-y-3 animate-in fade-in zoom-in duration-300">
                <h3 className="text-base font-bold text-accent-cyan flex items-center gap-2">
                  <Globe size={18} />
                  {t("remoteSupportTitle")}
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {locale === "en"
                    ? "To carry out the remote service, it is necessary to have TeamViewer installed on your device. If you do not have it yet, you can download it for free from the official site and install it before the appointment time."
                    : "Para realizar el servicio remoto, es necesario que tengas instalado TeamViewer en tu equipo. Si aún no lo tienes, puedes descargarlo de forma gratuita desde el sitio oficial e instalarlo antes de la hora acordada."}
                </p>
                <a
                  href={locale === "en" ? "https://www.teamviewer.com/en/download/windows/" : "https://www.teamviewer.com/es-mx/descarga/windows/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-accent-cyan hover:underline"
                >
                  {t("downloadTeamViewer")}
                </a>
              </div>
            )}

            {/* Teléfono */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4">
                {t("contactPhone")}
              </h2>
              <div className="flex flex-col lg:flex-row gap-3">
                <select
                  value={countryCode}
                  onChange={(e) => {
                    setCountryCode(e.target.value);
                    setPhone("");
                  }}
                  className="w-full lg:w-auto bg-bg-primary border border-border-subtle rounded-xl px-3 py-3 text-text-primary outline-none focus:border-accent-mint cursor-pointer"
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
                    inputMode="numeric"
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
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
                        inputMode="numeric"
                        value={numExt}
                        onChange={(e) => setNumExt(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-text-secondary mb-1">{t("intNumber")}</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={numInt}
                        onChange={(e) => setNumInt(e.target.value.replace(/\D/g, ""))}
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
                        inputMode="numeric"
                        value={zip}
                        onChange={handleZipChange}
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

            {/* t("paymentMethod") */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <CreditCard size={20} className="text-accent-mint" />
                Método de pago
              </h2>
              {paymentSettings ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("transfer")}
                      className={`p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
                        paymentMethod === "transfer"
                          ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_12px_var(--accent-mint-glow)]"
                          : "border-border-subtle hover:border-accent-cyan"
                      }`}
                    >
                      <Banknote size={24} className="mx-auto mb-2 text-accent-mint" />
                      <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">{t("transferLabel")}</p>
                      <p className="text-text-secondary text-[10px] mt-1">Mínimo {paymentSettings.min_percentage}%</p>
                    </button>
                    {paymentSettings.accept_cash && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("cash")}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          paymentMethod === "cash"
                            ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_12px_var(--accent-mint-glow)]"
                            : "border-border-subtle hover:border-accent-cyan"
                        }`}
                      >
                        <Banknote size={24} className="mx-auto mb-2 text-accent-magenta" />
                        <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">{t("cashLabel")}</p>
                        <p className="text-text-secondary text-[10px] mt-1">{t("fiftyPercentAdvance")}</p>
                      </button>
                    )}
                    {paymentSettings.accept_paypal && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("paypal")}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          paymentMethod === "paypal"
                            ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_12px_var(--accent-mint-glow)]"
                            : "border-border-subtle hover:border-accent-cyan"
                        }`}
                      >
                        <CreditCard size={24} className="mx-auto mb-2 text-blue-400" />
                        <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">PayPal</p>
                        <p className="text-text-secondary text-[10px] mt-1">{t("fullPayment")}</p>
                      </button>
                    )}
                    {paymentSettings.accept_mercadopago && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("mercadopago")}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          paymentMethod === "mercadopago"
                            ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_12px_var(--accent-mint-glow)]"
                            : "border-border-subtle hover:border-accent-cyan"
                        }`}
                      >
                        <CreditCard size={24} className="mx-auto mb-2 text-accent-cyan" />
                        <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">Mercado Pago</p>
                        <p className="text-text-secondary text-[10px] mt-1">{t("cardOxxo")}</p>
                      </button>
                    )}
                    {paymentSettings.accept_stripe && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("stripe")}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer text-center ${
                          paymentMethod === "stripe"
                            ? "border-accent-mint bg-accent-mint/10 shadow-[0_0_12px_var(--accent-mint-glow)]"
                            : "border-border-subtle hover:border-accent-cyan"
                        }`}
                      >
                        <CreditCard size={24} className="mx-auto mb-2 text-purple-400" />
                        <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">{t("stripeLabel")}</p>
                      </button>
                    )}
                  </div>

                  {paymentMethod === "transfer" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-1">
                      <p className="text-text-primary font-semibold">{paymentSettings.bank_name}</p>
                      <p className="text-text-secondary">Titular: {paymentSettings.account_holder}</p>
                      <p className="text-text-secondary">CLABE: {paymentSettings.interbank_key}</p>
                      <p className="text-accent-mint font-bold mt-2">
                        Debes transferir al menos el {paymentSettings.min_percentage}%: {formatPrice(total * paymentSettings.min_percentage / 100)}
                      </p>
                      <p className="text-text-secondary text-xs mt-1 italic">
                        * El anticipo del {paymentSettings.min_percentage}% cubre la compra de materiales y asegura la prestación del servicio.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "cash" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-1">
                      <p className="text-text-primary font-semibold">Pago en Efectivo</p>
                      <p className="text-text-secondary">{t("cashInfo")}</p>
                      <p className="text-accent-mint font-bold mt-2">
                        Anticipo: {formatPrice(total * 0.5)}
                      </p>
                    </div>
                  )}

                  {paymentMethod === "paypal" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-2 border border-blue-500/30 bg-blue-500/5">
                      <p className="text-text-primary font-semibold text-blue-400">Pago en Línea vía PayPal</p>
                      <p className="text-text-secondary text-xs leading-relaxed">
                        {t("paypalInfo")}
                      </p>
                      <div className="py-1.5 px-3 bg-blue-500/10 text-blue-400 font-mono text-[10px] rounded border border-blue-500/20 w-fit">
                        PREPARADO: Simulando cobro total de {formatPrice(total)}
                      </div>
                    </div>
                  )}

                  {paymentMethod === "mercadopago" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-2 border border-accent-cyan/30 bg-accent-cyan/5">
                      <p className="text-text-primary font-semibold text-accent-cyan">Pago en Línea con Mercado Pago</p>
                      <p className="text-text-secondary text-xs leading-relaxed">
                        {t("mercadopagoInfo")}
                      </p>
                      <div className="py-1.5 px-3 bg-accent-cyan/10 text-accent-cyan font-mono text-[10px] rounded border border-accent-cyan/20 w-fit">
                        PREPARADO: Simulando cobro total de {formatPrice(total)}
                      </div>
                    </div>
                  )}

                  {paymentMethod === "stripe" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-3 border border-purple-500/30 bg-purple-500/5">
                      <p className="text-text-primary font-semibold text-purple-400">Pago con Tarjeta (Stripe)</p>
                      <p className="text-text-secondary text-xs leading-relaxed">
                        {t("stripeInfo")}
                      </p>
                      {total <= 0 ? (
                        <div className="py-2 px-3 bg-accent-mint/10 text-accent-mint font-mono text-xs rounded-lg border border-accent-mint/20">
                          Total $0.00 MXN (100% descuento) — tu orden se confirmará directamente sin cargo a tarjeta.
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => setStripePaymentOption("full")}
                            className={`flex-1 p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                              stripePaymentOption === "full" || Math.round(total * ((paymentSettings?.min_percentage || 50) / 100) * 100) / 100 < 10
                                ? "border-purple-400 bg-purple-500/10 shadow-[0_0_10px_var(--accent-mint-glow)]"
                                : "border-purple-500/20 hover:border-purple-400/50"
                            }`}
                          >
                            <p className="font-bold text-text-primary text-xs uppercase tracking-wide">Pago completo</p>
                            <p className="text-purple-400 font-mono font-bold text-sm mt-1">{formatPrice(total)}</p>
                          </button>
                          {Math.round(total * ((paymentSettings?.min_percentage || 50) / 100) * 100) / 100 >= 10 && (
                            <button
                              type="button"
                              onClick={() => setStripePaymentOption("minimum")}
                              className={`flex-1 p-3 rounded-xl border-2 transition-all cursor-pointer text-center ${
                                stripePaymentOption === "minimum"
                                  ? "border-purple-400 bg-purple-500/10 shadow-[0_0_10px_var(--accent-mint-glow)]"
                                  : "border-purple-500/20 hover:border-purple-400/50"
                              }`}
                            >
                              <p className="font-bold text-text-primary text-xs uppercase tracking-wide">Mínimo {paymentSettings?.min_percentage || 50}%</p>
                              <p className="text-purple-400 font-mono font-bold text-sm mt-1">{formatPrice(total * ((paymentSettings?.min_percentage || 50) / 100))}</p>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-text-secondary text-sm">{t("loadingPayment")}</p>
              )}
            </div>

            {/* Comentario */}
            <div className="bg-bg-secondary rounded-2xl p-6 border border-border-subtle">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <MessageSquare size={20} className="text-accent-cyan" />
                {t("comments")}
              </h2>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={t("commentsPlaceholder")}
                rows={3}
                className="w-full bg-bg-primary border border-border-subtle rounded-xl px-4 py-3 text-text-primary outline-none focus:border-accent-mint resize-none"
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
                  <div key={`${item.product_id}-${item.selectedVariation?.id || "none"}`} className="flex items-center gap-3">
                    <Image
                      src={
                        !item.image_url || item.image_url === "/images/placeholder-product.webp"
                          ? theme === "dark"
                            ? "/images/placeholder-product-dark.webp"
                            : "/images/placeholder-product-light.webp"
                          : item.image_url
                      }
                      alt={item.name}
                      width={48}
                      height={48}
                      className="w-12 h-12 object-cover rounded-lg border border-border-subtle"
                    />
                    <div className="flex-1">
                      <p className="text-sm text-text-primary line-clamp-1 font-semibold">{item.name}</p>
                      {item.selectedVariation && (
                        <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wider">
                          {t("varLabel")} {locale === "en" ? item.selectedVariation.name_en : item.selectedVariation.name_es}
                        </p>
                      )}
                      <p className="text-xs text-text-secondary">
                        {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-bold font-mono text-accent-mint">
                      {formatPrice(item.quantity * item.price)}
                    </p>
                  </div>
                ))}
              </div>

              {items.length === 0 && role === "admin" && (
                <div className="text-center py-8 space-y-3">
                  <p className="text-text-secondary text-sm">Carrito vacío — modo prueba admin</p>
                  <button
                    type="button"
                    onClick={handleAddTestItem}
                    disabled={addingTestItem}
                    className="px-6 py-3 bg-accent-cyan text-white font-bold rounded-xl text-xs uppercase tracking-wider hover:shadow-neon-cyan hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                  >
                    {addingTestItem ? "Añadiendo..." : "Añadir servicio de prueba"}
                  </button>
                </div>
              )}

              {items.length > 0 && (
              <div className="border-t border-border-subtle pt-4 space-y-2">
                <div className="flex justify-between text-sm text-text-secondary font-mono">
                  <span>{t("subtotal")}</span>
                  <span>
                    {formatPrice(items.reduce((sum, i) => sum + i.quantity * i.price, 0))}
                  </span>
                </div>

                {/* Cupón */}
                {paymentSettings?.coupons_enabled !== false && (
                  <>
                {couponCode ? (
                  <div className="flex items-center justify-between bg-accent-cyan/10 border border-accent-cyan/20 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Tag size={14} className="text-accent-cyan" />
                      <span className="text-accent-cyan font-bold text-xs uppercase tracking-wider font-mono">
                        {couponCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-accent-cyan font-mono text-xs font-bold">
                        -{formatPrice(discount)}
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-error hover:bg-error/10 rounded p-0.5 transition-colors cursor-pointer"
                        title={t("removeCoupon")}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        setCouponError("");
                        setCouponSuccess("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyCoupon();
                        }
                      }}
                      placeholder={t("couponPlaceholder")}
                      className="flex-1 bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-xs uppercase focus:outline-none focus:border-accent-mint/50 focus:bg-bg-secondary transition-all font-mono text-text-primary"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                      className="bg-accent-cyan text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:shadow-neon-cyan hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      {couponLoading ? "..." : t("applyCoupon")}
                    </button>
                  </div>
                )}

                {couponError && (
                  <div className="flex items-center gap-2 mt-2 bg-error/10 border border-error/30 rounded-lg px-3 py-2">
                    <X size={12} className="text-error shrink-0" />
                    <p className="text-error text-[11px] font-semibold">{couponError}</p>
                  </div>
                )}
                {couponSuccess && (
                  <p className="text-accent-mint text-[11px] mt-1.5 font-semibold">{couponSuccess}</p>
                )}

                {discount > 0 && (
                  <div className="flex justify-between text-sm text-accent-cyan font-mono font-bold">
                    <span>{t("discount")}</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                                  </>
                )}
                <div className="flex justify-between font-bold text-lg text-text-primary pt-3 mt-3 border-t border-border-subtle/50 font-mono">
                  <span>{t("total")}</span>
                  <span className="text-accent-mint text-xl drop-shadow-[0_0_5px_var(--accent-mint-glow)]">{formatPrice(total)}</span>
                </div>
              </div>
              )}

              <button
                type="button"
                onClick={() => {
                  clearCart();
                  addToast(tr("admin.errors.orderCancelled"), "info");
                  router.push("/servicios");
                }}
                className="w-full mt-6 py-3 border border-error text-error font-medium rounded-xl hover:bg-error/10 transition-all cursor-pointer"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={submitting || items.length === 0 || !isFormValid()}
                className="w-full mt-3 py-4 bg-accent-mint text-bg-primary font-extrabold uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_var(--accent-mint-glow)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                {submitting ? t("processing") : t("confirm")}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Modal de éxito post-orden */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-bg-secondary border border-accent-mint/30 rounded-2xl p-8 max-w-md w-full text-center space-y-4 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 rounded-full bg-accent-mint/20 flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-accent-mint" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-text-primary">{t("orderSuccess")}</h2>
            <p className="text-text-secondary text-sm">
              {lastOrderId && t("orderSuccessMessage", { orderId: lastOrderId })}
            </p>
            <p className="text-text-secondary text-xs">
              {t("whatsappPrompt") || "Presiona el botón de WhatsApp para enviar los detalles al técnico y agilizar tu servicio."}
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <a
                href={lastWhatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#25D366] text-white font-bold rounded-xl hover:bg-[#20BD5A] transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {t("sendWhatsApp") || "Enviar por WhatsApp"}
              </a>
              <button
                onClick={() => router.push("/")}
                className="w-full py-3 bg-accent-mint text-bg-primary font-semibold rounded-xl hover:shadow-neon-mint transition-all"
              >
                {t("goHome") || "Ir al inicio"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
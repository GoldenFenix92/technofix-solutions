"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCartStore } from "@/store/cartStore";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { Shield, Globe, Home, CreditCard, Banknote, MessageSquare } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import AppointmentPicker from "@/components/AppointmentPicker";
import { generateTicketText, getWhatsAppLink } from "@/lib/notifications";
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
  const locale = useLocale();
  const { user, loading: authLoading } = useAuth();
  const { items, getTotal, discount, couponCode, couponId, clearCart } = useCartStore();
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

  useEffect(() => {
    setMounted(true);
  }, []);

  const [appointmentSlotId, setAppointmentSlotId] = useState<number | null>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");

  const [paymentSettings, setPaymentSettings] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<"transfer" | "cash" | "paypal" | "mercadopago">("transfer");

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

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= maxDigits) setPhone(value);
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    setZip(value);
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

    const orderData = {
      items: items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        selectedVariation: item.selectedVariation || null,
      })),
      shipping_address: {
        address: `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`,
        city: "Villahermosa",
        state: "Tabasco",
        zip,
        country: selectedCountry.country,
        phone: `${countryCode}${phone}`,
        service_type: serviceType,
        comments, // NUEVO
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
        {
          fullName: user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Cliente",
          phone: `${countryCode}${phone}`,
          address: `${calle} #${numExt} ${numInt ? `Int ${numInt}` : ""}, Col. ${colonia}`,
          comments,
          serviceType: serviceType,
        },
        appointmentDate,
        appointmentTime
      );
      const adminWhatsApp = getWhatsAppLink("529935180334", ticketText);
      window.open(adminWhatsApp, "_blank");

      addToast(t("orderSuccess"), "success");
      router.push("/");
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
                  {locale === "en" ? "Remote Support via TeamViewer" : "Soporte Remoto a través de TeamViewer"}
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
                  {locale === "en" ? "Download Official TeamViewer →" : "Descargar TeamViewer Oficial →"}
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

            {/* Método de pago */}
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
                      <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">Transferencia</p>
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
                        <p className="font-semibold text-text-primary text-xs uppercase tracking-wide">Efectivo</p>
                        <p className="text-text-secondary text-[10px] mt-1">50% anticipo</p>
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
                        <p className="text-text-secondary text-[10px] mt-1">Pago Completo</p>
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
                        <p className="text-text-secondary text-[10px] mt-1">Tarjeta / Oxxo</p>
                      </button>
                    )}
                  </div>

                  {paymentMethod === "transfer" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-1">
                      <p className="text-text-primary font-semibold">{paymentSettings.bank_name}</p>
                      <p className="text-text-secondary">Titular: {paymentSettings.account_holder}</p>
                      <p className="text-text-secondary">CLABE: {paymentSettings.interbank_key}</p>
                      <p className="text-accent-mint font-bold mt-2">
                        Debes transferir al menos el {paymentSettings.min_percentage}%: $
                        {(total * paymentSettings.min_percentage / 100).toFixed(2)} MXN
                      </p>
                      <p className="text-text-secondary text-xs mt-1 italic">
                        * El anticipo del {paymentSettings.min_percentage}% cubre la compra de materiales y asegura la prestación del servicio.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "cash" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-1">
                      <p className="text-text-primary font-semibold">Pago en Efectivo</p>
                      <p className="text-text-secondary">Se requiere liquidar un anticipo del 50% en sitio al iniciar la labor técnica.</p>
                      <p className="text-accent-mint font-bold mt-2">
                        Anticipo: ${(total * 0.5).toFixed(2)} MXN
                      </p>
                    </div>
                  )}

                  {paymentMethod === "paypal" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-2 border border-blue-500/30 bg-blue-500/5">
                      <p className="text-text-primary font-semibold text-blue-400">Pago en Línea vía PayPal</p>
                      <p className="text-text-secondary text-xs leading-relaxed">
                        Serás redirigido de forma automática a la pasarela oficial de PayPal para concretar tu pago de manera 100% segura.
                      </p>
                      <div className="py-1.5 px-3 bg-blue-500/10 text-blue-400 font-mono text-[10px] rounded border border-blue-500/20 w-fit">
                        PREPARADO: Simulando cobro total de ${total.toFixed(2)} MXN
                      </div>
                    </div>
                  )}

                  {paymentMethod === "mercadopago" && (
                    <div className="bg-bg-primary rounded-xl p-4 text-sm space-y-2 border border-accent-cyan/30 bg-accent-cyan/5">
                      <p className="text-text-primary font-semibold text-accent-cyan">Pago en Línea con Mercado Pago</p>
                      <p className="text-text-secondary text-xs leading-relaxed">
                        Paga con tarjetas de débito/crédito, transferencias bancarias o depósitos físicos (Oxxo).
                      </p>
                      <div className="py-1.5 px-3 bg-accent-cyan/10 text-accent-cyan font-mono text-[10px] rounded border border-accent-cyan/20 w-fit">
                        PREPARADO: Simulando cobro total de ${total.toFixed(2)} MXN
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-text-secondary text-sm">Cargando configuración de pago...</p>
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
                      {item.selectedVariation && (
                        <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wider">
                          Var: {locale === "en" ? item.selectedVariation.name_en : item.selectedVariation.name_es}
                        </p>
                      )}
                      <p className="text-xs text-text-secondary">
                        {item.quantity} × ${item.price.toFixed(2)} MXN
                      </p>
                    </div>
                    <p className="text-sm font-bold font-mono text-accent-mint">
                      ${(item.quantity * item.price).toFixed(2)} MXN
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border-subtle pt-4 space-y-2">
                <div className="flex justify-between text-sm text-text-secondary font-mono">
                  <span>{t("subtotal")}</span>
                  <span>
                    ${items.reduce((sum, i) => sum + i.quantity * i.price, 0).toFixed(2)} MXN
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-accent-cyan font-mono font-bold">
                    <span>{t("discount")} {couponCode && `(${couponCode})`}</span>
                    <span>-${discount.toFixed(2)} MXN</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-text-primary pt-3 mt-3 border-t border-border-subtle/50 font-mono">
                  <span>{t("total")}</span>
                  <span className="text-accent-mint text-xl drop-shadow-[0_0_5px_var(--accent-mint-glow)]">${total.toFixed(2)} MXN</span>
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
                disabled={submitting || items.length === 0 || !isFormValid()}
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
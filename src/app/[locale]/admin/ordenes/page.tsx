"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import AppointmentPicker from "@/components/AppointmentPicker";
import { Eye, RefreshCw, Edit3, Trash2, X, Download } from "lucide-react";
import { formatPrice } from "@/lib/formatPrice";
import { OrderItemsList, OrderItemsPrintTable } from "@/components/OrderItemsDisplay";

interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  price_at_time: number;
  products: {
    name_es: string;
    image_url?: string;
  };
  selected_variation?: {
    id: string;
    name_es: string;
    name_en: string;
    price_modifier: number;
  } | null;
}

interface Order {
  id: number;
  user_id: string;
  status: string;
  total: number;
  payment_method: string | null;
  charged_amount: number | null;
  created_at: string;
  shipping_address: any;
  appointment_date?: string | null;
  appointment_time?: string | null;
  appointment_slot_id?: number | null;
  profiles: {
    full_name: string;
    phone?: string;
  };
  coupons?: {
    code: string;
    discount_type: string;
    discount_value: number;
  };
  order_items: OrderItem[];
  hidden_by_admin?: boolean;
}

export default function AdminOrdenes() {
  const t = useTranslations("admin.orders");
  const { addToast } = useToast();
  const { theme } = useTheme();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editZip, setEditZip] = useState("");
  const [editItems, setEditItems] = useState<OrderItem[]>([]);
  const [editSlotId, setEditSlotId] = useState<number | null>(null);
  const [addProductModal, setAddProductModal] = useState(false);
  const [availableProducts, setAvailableProducts] = useState<any[]>([]);
  const [selectedAddProduct, setSelectedAddProduct] = useState<any | null>(null);
  const [selectedAddVariation, setSelectedAddVariation] = useState<any | null>(null);
  const [addQuantity, setAddQuantity] = useState(1);
  const [saving, setSaving] = useState(false);
  const [showEliminated, setShowEliminated] = useState(false);
  const [editCancellationReason, setEditCancellationReason] = useState("");
  const [cancelModalOrderId, setCancelModalOrderId] = useState<number | null>(null);
  const [cancelModalReason, setCancelModalReason] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const url = filter === "all" ? "/api/admin/orders" : `/api/admin/orders?status=${filter}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      setOrders(showEliminated ? data : data.filter((o: Order) => !o.hidden_by_admin));
    } else {
      addToast(t("statusError"), "error");
    }
    setLoading(false);
  }, [filter, showEliminated, addToast, t]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status: newStatus }),
    });
    if (res.ok) {
      addToast(t("statusUpdated"), "success");
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => prev ? { ...prev, status: newStatus } : null);
      }
    } else {
      const errBody = await res.json().catch(() => ({}));
      addToast(errBody.error || t("statusError"), "error");
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalOrderId) return;
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: cancelModalOrderId, status: "cancelled", cancellation_reason: cancelModalReason }),
    });
    if (res.ok) {
      addToast(t("statusUpdated"), "success");
      fetchOrders();
    } else {
      const errBody = await res.json().catch(() => ({}));
      addToast(errBody.error || t("statusError"), "error");
    }
    setCancelModalOrderId(null);
    setCancelModalReason("");
  };

  const openViewModal = (order: Order) => {
    setSelectedOrder(order);
    setViewModal(true);
  };

  const openEditModal = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditDate(order.appointment_date || "");
    setEditTime(order.appointment_time || "");
    setEditSlotId(order.appointment_slot_id || null);
    const addr = (order.shipping_address as Record<string, any>) || {};
    setEditAddress(addr.address || "");
    setEditPhone(addr.phone || "");
    setEditCity(addr.city || "");
    setEditState(addr.state || "");
    setEditZip(addr.zip || "");
    setEditItems(order.order_items || []);
    setEditCancellationReason(addr.cancellation_reason || "");
    setEditModal(true);
    fetch("/api/admin/products").then(r => r.ok && r.json()).then(setAvailableProducts).catch(() => {});
  };

  const closeModals = () => {
    setViewModal(false);
    setEditModal(false);
    setSelectedOrder(null);
  };

  const handleSaveEdit = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedOrder.id,
          status: editStatus,
          appointment_date: editDate || null,
          appointment_time: editTime || null,
          appointment_slot_id: editSlotId,
          order_items: editItems.map(item => ({
            id: item.id,
            product_id: item.product_id,
            quantity: item.quantity,
            price_at_time: item.price_at_time,
            selected_variation: item.selected_variation || null,
          })),
          shipping_address: {
            ...(selectedOrder.shipping_address as Record<string, any> || {}),
            address: editAddress,
            phone: editPhone,
            city: editCity,
            state: editState,
            zip: editZip,
            cancellation_reason: editStatus === "cancelled" ? editCancellationReason : "",
          },
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        addToast(err.error || t("orderUpdateError"), "error");
      } else {
        addToast(t("orderUpdated"), "success");
        fetchOrders();
        closeModals();
      }
    } catch {
      addToast(t("connectionError"), "error");
    }
    setSaving(false);
  };

  const handleDeleteOrder = async (orderId: number) => {
    if (!confirm(t("confirmHide"))) return;
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, hidden_by_admin: true }),
    });
    if (res.ok) {
      addToast(t("hiddenToast"), "info");
      fetchOrders();
      if (selectedOrder?.id === orderId) closeModals();
    } else {
      addToast(t("hideError"), "error");
    }
  };

  const handleRestoreOrder = async (orderId: number) => {
    const res = await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, hidden_by_admin: false }),
    });
    if (res.ok) {
      addToast("Orden restaurada", "success");
      fetchOrders();
    } else {
      addToast(t("hideError"), "error");
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "var(--accent-magenta)",
      processing: "var(--accent-cyan)",
      shipped: "var(--accent-mint)",
      delivered: "var(--success)",
      cancelled: "var(--error)",
    };
    return colors[status] || "var(--text-secondary)";
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-MX", {
      year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">{t("title")}</h1>
        <div className="flex items-center gap-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            className="bg-bg-secondary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint">
            <option value="all">{t("all")}</option>
            <option value="pending">{t("pending")}</option>
            <option value="processing">{t("processing")}</option>
            <option value="shipped">{t("shipped")}</option>
            <option value="delivered">{t("delivered")}</option>
            <option value="cancelled">{t("cancelled")}</option>
          </select>
          <button onClick={fetchOrders} className="p-2 rounded-lg hover:bg-bg-secondary transition-colors" title={t("refresh")}>
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
          <button
            onClick={() => setShowEliminated(!showEliminated)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${showEliminated ? "bg-error/20 text-error" : "bg-bg-primary text-text-secondary hover:bg-bg-elevated"}`}
          >
            {showEliminated ? t("hideHidden") : t("showHidden")}
          </button>
        </div>
      </div>

      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary">
                <th className="text-left p-3">{t("id")}</th>
                <th className="text-left p-3">{t("client")}</th>
                <th className="text-left p-3">{t("total")}</th>
                <th className="text-left p-3 hidden md:table-cell">{t("coupon")}</th>
                <th className="text-left p-3">{t("status")}</th>
                <th className="text-left p-3 hidden sm:table-cell">{t("date")}</th>
                <th className="text-left p-3">{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && orders.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-text-secondary">{t("loading")}</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-text-secondary">{t("noResults")}</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3 font-mono text-accent-mint">#{order.id}</td>
                    <td className="p-3">
                      <div>
                        <p className="text-text-primary font-medium">{order.profiles?.full_name || t("n/a")}</p>
                        {order.profiles?.phone && <p className="text-text-secondary text-xs">{order.profiles.phone}</p>}
                      </div>
                    </td>
                    <td className="p-3 text-text-primary font-medium">{formatPrice(order.total)}</td>
                    <td className="p-3 hidden md:table-cell">
                      {order.coupons ? <span className="text-accent-cyan font-mono text-xs">{order.coupons.code}</span> : <span className="text-text-secondary">—</span>}
                    </td>
                    <td className="p-3">
                      <select value={order.status} onChange={(e) => {
                        if (e.target.value === "cancelled") {
                          setCancelModalOrderId(order.id);
                          setCancelModalReason(order.shipping_address?.cancellation_reason || "");
                        } else {
                          handleStatusChange(order.id, e.target.value);
                        }
                      }}
                        className="bg-transparent text-sm font-medium outline-none cursor-pointer" style={{ color: getStatusColor(order.status) }}>
                        <option value="pending">{t("pending")}</option>
                        <option value="processing">{t("processing")}</option>
                        <option value="shipped">{t("shipped")}</option>
                        <option value="delivered">{t("delivered")}</option>
                        <option value="cancelled">{t("cancelled")}</option>
                      </select>
                    </td>
                    <td className="p-3 text-text-secondary text-xs hidden sm:table-cell">{formatDate(order.created_at)}</td>
                    <td className="p-3 flex gap-2">
                      <button onClick={() => openViewModal(order)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                        <Eye size={16} className="text-accent-mint" />
                      </button>
                      <button onClick={() => openEditModal(order)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                        <Edit3 size={16} className="text-accent-cyan" />
                      </button>
                      {order.hidden_by_admin ? (
                        <button onClick={() => handleRestoreOrder(order.id)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer" title="Restaurar">
                          <RefreshCw size={16} className="text-accent-mint" />
                        </button>
                      ) : (
                        <button onClick={() => handleDeleteOrder(order.id)} className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer">
                          <Trash2 size={16} className="text-error" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de visualización */}
      <Modal isOpen={viewModal} onClose={closeModals} title={`${t("detailTitle")}${selectedOrder?.id}`} size="lg" headerExtra={
        <div className="flex gap-2 print:hidden">
          <a
            href={`/api/orders/${selectedOrder?.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 bg-accent-mint/10 text-accent-mint rounded-lg hover:bg-accent-mint hover:text-bg-primary transition-all text-xs font-semibold flex items-center gap-1.5"
          >
            <Download size={14} /> {t("downloadPdf")}
          </a>
        </div>
      }>
        {selectedOrder && (
          <div className="space-y-6">
            <div className="bg-bg-primary rounded-xl p-4">
              <h3 className="font-semibold text-text-primary mb-3">{t("clientData")}</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><p className="text-text-secondary">{t("name")}</p><p className="text-text-primary">{selectedOrder.profiles?.full_name || t("n/a")}</p></div>
                <div><p className="text-text-secondary">{t("phone")}</p><p className="text-text-primary">{selectedOrder.shipping_address?.phone || selectedOrder.profiles?.phone || t("n/a")}</p></div>
                <div><p className="text-text-secondary">{t("email")}</p><p className="text-text-primary">{selectedOrder.shipping_address?.email || t("n/a")}</p></div>
                <div><p className="text-text-secondary">{t("paymentMethod")}</p><p className="text-text-primary">{selectedOrder.payment_method === "card" ? "Stripe (Tarjeta)" : selectedOrder.payment_method === "cash" ? "Efectivo" : selectedOrder.payment_method === "transfer" ? "Transferencia" : t("n/a")}</p></div>
                <div><p className="text-text-secondary">{t("status")}</p><span className="font-medium" style={{ color: getStatusColor(selectedOrder.status) }}>{t(selectedOrder.status)}</span></div>
              </div>
            </div>
            {(selectedOrder.appointment_date || selectedOrder.appointment_time) && (
              <div className="bg-bg-primary rounded-xl p-4">
                <h3 className="font-semibold text-text-primary mb-3">{t("appointment")}</h3>
                <div className="text-sm space-y-1">
                  {selectedOrder.appointment_date && <p className="text-text-primary">{new Date(selectedOrder.appointment_date + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>}
                  {selectedOrder.appointment_time && <p className="text-text-secondary">{selectedOrder.appointment_time}</p>}
                  {selectedOrder.shipping_address?.service_type === "remote" && <p className="text-xs font-bold text-accent-cyan font-mono mt-1">{t("remoteService")}</p>}
                </div>
              </div>
            )}
            {selectedOrder.shipping_address && (
              <div className="bg-bg-primary rounded-xl p-4">
                <h3 className="font-semibold text-text-primary mb-3">
                  {selectedOrder.shipping_address.service_type === "remote" ? t("locationTitle") : t("shippingAddress")}
                </h3>
                {selectedOrder.shipping_address.service_type === "remote" ? (
                  <p className="text-sm font-bold text-accent-cyan font-mono">{t("remoteService")}</p>
                ) : (
                  <div className="text-sm space-y-1">
                    {selectedOrder.shipping_address.address && <p className="text-text-primary">{selectedOrder.shipping_address.address}</p>}
                    <p className="text-text-secondary">{[selectedOrder.shipping_address.city, selectedOrder.shipping_address.state, selectedOrder.shipping_address.zip].filter(Boolean).join(", ")}</p>
                    {selectedOrder.shipping_address.country && <p className="text-text-secondary">{selectedOrder.shipping_address.country}</p>}
                  </div>
                )}
              </div>
            )}
            {selectedOrder.status === "cancelled" && selectedOrder.shipping_address?.cancellation_reason && (
              <div className="bg-error/10 rounded-xl p-4 border border-error/20">
                <h3 className="font-semibold text-text-primary mb-1">{t("cancellationReason")}</h3>
                <p className="text-sm text-text-primary">{selectedOrder.shipping_address.cancellation_reason}</p>
              </div>
            )}
            <div>
              <h3 className="font-semibold text-text-primary mb-3">{t("products")}</h3>
              <OrderItemsList items={selectedOrder.order_items || []} />
            </div>
            <div className="bg-bg-primary rounded-xl p-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-text-secondary"><span>{t("subtotal")}</span><span>{formatPrice(selectedOrder.total)}</span></div>
                {selectedOrder.coupons && <div className="flex justify-between text-accent-cyan"><span>{t("coupon")}: {selectedOrder.coupons.code}</span><span>{selectedOrder.coupons.discount_type === "percentage" ? `${selectedOrder.coupons.discount_value}%` : formatPrice(selectedOrder.coupons.discount_value)}</span></div>}
                <div className="flex justify-between font-semibold text-text-primary pt-2 border-t border-border-subtle"><span>{t("total")}</span><span className="text-accent-mint">{formatPrice(selectedOrder.total)}</span></div>
                {selectedOrder.charged_amount != null && selectedOrder.charged_amount < selectedOrder.total && (
                  <>
                    <div className="flex justify-between text-sm pt-1"><span className="text-text-secondary">Pagado</span><span className="text-accent-cyan">{formatPrice(selectedOrder.charged_amount)}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-text-secondary">Restante</span><span className="text-error font-semibold">{formatPrice(selectedOrder.total - selectedOrder.charged_amount)}</span></div>
                  </>
                )}
                {selectedOrder.charged_amount != null && selectedOrder.charged_amount >= selectedOrder.total && (
                  <div className="flex justify-between text-sm pt-1"><span className="text-text-secondary">Pagado</span><span className="text-accent-mint font-semibold">{formatPrice(selectedOrder.charged_amount)}</span></div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* PLANTILLA EXCLUSIVA DE IMPRESIÓN PARA ADMIN - Solo visible al imprimir */}
      {selectedOrder && viewModal && (
        <div className="hidden print:block bg-white text-black p-8 font-sans w-full max-w-[800px] mx-auto text-sm leading-relaxed">
          {/* Cabecera */}
          <div className="flex items-center justify-between border-b-2 border-gray-300 pb-4 mb-6">
            <div>
              <img src="/images/logo-light.svg" alt="TechnoFix" className="h-10 w-auto mb-1" />
              <p className="text-xs text-gray-500 font-mono">Tu Socio Tecnológico Confidente</p>
            </div>
            <div className="text-right text-xs text-gray-600 font-mono">
              <h2 className="font-bold text-black text-lg">TECHNOFIX SOLUTIONS</h2>
              <p>Soporte Técnico Especializado</p>
              <p>https://web-technofix-solutions.vercel.app</p>
            </div>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-black uppercase tracking-wider">
              Comprobante de Orden #{selectedOrder.id}
            </h1>
            <p className="text-xs text-gray-500 font-mono mt-1">
              Fecha de Orden: {formatDate(selectedOrder.created_at)}
            </p>
          </div>

          {/* Info cliente y detalles del servicio */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="border border-gray-200 rounded-xl p-4">
              <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">Datos del Cliente</h3>
              <div className="space-y-1 text-xs">
                <p><span className="text-gray-500">Nombre:</span> <strong className="text-black">{selectedOrder.profiles?.full_name || "N/A"}</strong></p>
                <p><span className="text-gray-500">Teléfono:</span> <span className="text-black">{selectedOrder.profiles?.phone || selectedOrder.shipping_address?.phone || "N/A"}</span></p>
                {selectedOrder.shipping_address?.phone && selectedOrder.profiles?.phone !== selectedOrder.shipping_address?.phone && (
                  <p><span className="text-gray-500">Tel. contacto:</span> <span className="text-black">{selectedOrder.shipping_address.phone}</span></p>
                )}
                <p><span className="text-gray-500">Método de Pago:</span> <strong className="text-black">{selectedOrder.payment_method === "card" ? "Stripe (Tarjeta)" : selectedOrder.payment_method === "cash" ? "Efectivo" : selectedOrder.payment_method === "transfer" ? "Transferencia" : "N/A"}</strong></p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-4">
              <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">Detalles del Servicio</h3>
              <div className="space-y-1 text-xs">
                <p>
                  <span className="text-gray-500">Tipo de Servicio:</span>{" "}
                  <strong className="text-black">
                    {selectedOrder.shipping_address?.service_type === "remote" ? "SERVICIO REMOTO" : "A DOMICILIO / PRESENCIAL"}
                  </strong>
                </p>
                {selectedOrder.appointment_date && (
                  <p>
                    <span className="text-gray-500">Cita Agendada:</span>{" "}
                    <strong className="text-black">
                      {new Date(selectedOrder.appointment_date + "T00:00:00").toLocaleDateString("es-MX", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                    </strong>
                  </p>
                )}
                {selectedOrder.appointment_time && (
                  <p><span className="text-gray-500">Horario:</span> <span className="text-black">{selectedOrder.appointment_time}</span></p>
                )}
                <p>
                  <span className="text-gray-500">Estado:</span>{" "}
                  <strong className="text-black uppercase">{selectedOrder.status}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Dirección / Servicio */}
          <div className="border border-gray-200 rounded-xl p-4 mb-6">
            <h3 className="font-bold text-black border-b border-gray-200 pb-1 mb-2 text-xs uppercase tracking-wider">Ubicación de Atención</h3>
            {selectedOrder.shipping_address?.service_type === "remote" ? (
              <p className="text-sm font-bold text-black">SERVICIO REMOTO</p>
            ) : (
              <>
                <p className="text-sm font-semibold text-black">{selectedOrder.shipping_address?.address || "N/A"}</p>
                <p className="text-xs text-gray-500 font-mono mt-1">
                  {[selectedOrder.shipping_address?.city, selectedOrder.shipping_address?.state, selectedOrder.shipping_address?.zip].filter(Boolean).join(", ")}
                </p>
              </>
            )}
          </div>

          {/* Tabla de productos */}
          <div className="mb-6">
            <h3 className="font-bold text-black text-xs uppercase tracking-wider mb-2">Artículos Contratados</h3>
            <OrderItemsPrintTable items={selectedOrder.order_items || []} />
          </div>

          {/* Totales */}
          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-1.5 text-xs text-right border-t border-gray-200 pt-3">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal:</span>
                <span className="text-black">{formatPrice(selectedOrder.total)}</span>
              </div>
              {selectedOrder.coupons && (
                <div className="flex justify-between text-gray-500">
                  <span>Cupón ({selectedOrder.coupons.code}):</span>
                  <span className="text-black">
                    {selectedOrder.coupons.discount_type === "percentage"
                      ? `${selectedOrder.coupons.discount_value}% desc.`
                      : formatPrice(selectedOrder.coupons.discount_value)}
                  </span>
                </div>
              )}
              {selectedOrder.charged_amount != null && selectedOrder.charged_amount < selectedOrder.total && (
                <>
                  <div className="flex justify-between text-gray-500">
                    <span>Pagado:</span>
                    <span className="text-black">{formatPrice(selectedOrder.charged_amount)}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Restante:</span>
                    <span className="text-black font-semibold">{formatPrice(selectedOrder.total - selectedOrder.charged_amount)}</span>
                  </div>
                </>
              )}
              {selectedOrder.charged_amount != null && selectedOrder.charged_amount >= selectedOrder.total && (
                <div className="flex justify-between text-gray-500">
                  <span>Pagado:</span>
                  <span className="text-black">{formatPrice(selectedOrder.charged_amount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm text-black border-t border-gray-300 pt-2">
                <span>Total a Cobrar:</span>
                <span className="text-black text-base">{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>
          </div>

          {/* Pie de página */}
          <div className="border-t border-gray-300 pt-6 text-center text-[10px] text-gray-500 font-mono leading-relaxed">
            <p className="font-bold text-black mb-1">¡Gracias por tu preferencia!</p>
            <p>Este comprobante de servicio sirve como registro de orden. Conserva este documento para cualquier aclaración técnica.</p>
            <p className="mt-1">© 2026 TechnoFix Solutions - Tu Socio Tecnológico Confidente</p>
          </div>
        </div>
      )}

      {/* Modal de edición */}
      <Modal isOpen={editModal} onClose={closeModals} title={`${t("editTitle")}${selectedOrder?.id}`} size="lg">
        {selectedOrder && (
          <div className="space-y-4">
            <FormField label={t("status")} name="status" type="select" value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              options={["pending","processing","shipped","delivered","cancelled"].map(s => ({ value: s, label: t(s as any) || s }))} />
            <AppointmentPicker
              onSelect={(slotId, date, time) => {
                setEditSlotId(slotId);
                setEditDate(date);
                setEditTime(time);
              }}
              selectedSlotId={editSlotId}
              initialDate={editDate}
              currentSlotId={selectedOrder?.appointment_slot_id ?? null}
              excludeOrderId={selectedOrder?.id ?? null}
            />
            {editStatus === "cancelled" && (
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">{t("cancellationReason")}</label>
                <textarea
                  value={editCancellationReason}
                  onChange={(e) => setEditCancellationReason(e.target.value)}
                  placeholder={t("cancellationReasonPlaceholder")}
                  rows={3}
                  className="w-full bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint resize-none"
                />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={t("phone")} name="phone" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
              {selectedOrder.shipping_address?.service_type !== "remote" && (
                <>
                  <FormField label={t("address")} name="address" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
                  <FormField label={t("city")} name="city" value={editCity} onChange={(e) => setEditCity(e.target.value)} />
                  <FormField label={t("state")} name="state" value={editState} onChange={(e) => setEditState(e.target.value)} />
                  <FormField label={t("zip")} name="zip" value={editZip} onChange={(e) => setEditZip(e.target.value)} />
                </>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-text-primary mb-2">{t("products")}</h3>
              <div className="space-y-2">
                {editItems.map((item, idx) => {
                  const sv = item.selected_variation;
                  const isBundleSubItem = sv && typeof sv === "object" && "_bundle_id" in sv;
                  const name = item.products?.name_es || "Producto";
                  const price = item.price_at_time;
                  return (
                    <div key={item.id} className={`flex items-center gap-3 rounded-lg p-3 ${isBundleSubItem ? "bg-bg-secondary pl-6" : "bg-bg-primary"}`}>
                      {!isBundleSubItem && (
                        <img src={!item.products?.image_url || item.products?.image_url === "/images/placeholder-product.png" || item.products?.image_url === "/images/placeholder-product.svg" ? (theme === "dark" ? "/images/placeholder-product-dark.webp" : "/images/placeholder-product-light.webp") : item.products.image_url} alt={name} className="w-10 h-10 object-cover rounded-lg" />
                      )}
                      <div className="flex-1">
                        {isBundleSubItem && (
                          <p className="text-[10px] font-bold uppercase tracking-wider text-accent-mint mb-0.5">PAQUETE: {(sv as any)._bundle_name}</p>
                        )}
                        <p className={`text-text-primary ${isBundleSubItem ? "text-xs" : "text-sm"}`}>{name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-text-secondary">{t("quantity")}</span>
                          <input type="number" min="1" value={item.quantity}
                            onChange={(e) => {
                              const newItems = [...editItems];
                              newItems[idx] = { ...newItems[idx], quantity: parseInt(e.target.value) };
                              setEditItems(newItems);
                            }}
                            className="w-16 bg-bg-secondary border border-border-subtle rounded px-2 py-1 text-xs text-text-primary text-center" />
                          <span className="text-xs text-text-secondary">× {formatPrice(price)}</span>
                        </div>
                      </div>
                      <button onClick={() => setEditItems(editItems.filter((_, i) => i !== idx))} className="text-error hover:text-red-400"><X size={16} /></button>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setAddProductModal(true)}
                className="mt-2 px-3 py-1.5 text-xs font-semibold bg-accent-mint/10 text-accent-mint rounded-lg hover:bg-accent-mint hover:text-bg-primary transition-all"
              >
                + {t("addProduct") || "Agregar producto"}
              </button>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={closeModals} className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold">{t("cancel")}</button>
              <button onClick={handleSaveEdit} disabled={saving} className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm">{saving ? t("saving") : t("saveChanges")}</button>
            </div>
          </div>
        )}

        {/* Selector de productos para agregar */}
        {addProductModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4" onClick={() => setAddProductModal(false)}>
            <div className="bg-bg-secondary border border-border-subtle rounded-xl p-4 max-w-md w-full max-h-96 overflow-y-auto" onClick={e => e.stopPropagation()}>
              <h4 className="text-sm font-semibold text-text-primary mb-3">{t("selectProduct") || "Seleccionar producto"}</h4>
              {availableProducts.length === 0 ? (
                <p className="text-xs text-text-secondary">{t("loading")}</p>
              ) : (
                <div className="space-y-1">
                  {availableProducts.map((p: any) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddProduct(p);
                        setSelectedAddVariation(null);
                        setAddQuantity(1);
                      }}
                      className={"w-full text-left px-3 py-2 rounded-lg text-xs transition-colors " +
                        (selectedAddProduct?.id === p.id
                          ? "bg-accent-mint/20 text-accent-mint border border-accent-mint/30"
                          : "bg-bg-primary text-text-primary hover:bg-bg-elevated border border-border-subtle")}
                    >
                      {p.name_es}
                      {p.original_price && <span className="ml-2 text-text-secondary">${p.original_price}</span>}
                    </button>
                  ))}
                </div>
              )}
              {selectedAddProduct && (
                <div className="mt-3 space-y-2 border-t border-border-subtle pt-3">
                  {selectedAddProduct.variations?.length > 0 && (
                    <select
                      value={selectedAddVariation?.id || ""}
                      onChange={(e) => setSelectedAddVariation(
                        selectedAddProduct.variations.find((v: any) => String(v.id) === e.target.value) || null
                      )}
                      className="w-full bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-xs text-text-primary"
                    >
                      <option value="">{t("noVariation") || "Sin variante"}</option>
                      {selectedAddProduct.variations.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name_es} (${v.price_modifier})</option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-text-secondary">{t("quantity")}</label>
                    <input type="number" min="1" value={addQuantity}
                      onChange={(e) => setAddQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 bg-bg-primary border border-border-subtle rounded px-2 py-1 text-xs text-text-primary text-center" />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const price = selectedAddVariation
                          ? selectedAddVariation.price_modifier
                          : (selectedAddProduct.original_price || selectedAddProduct.price || 0);
                        const newItem = {
                          id: -(Date.now()),  // temp negative ID
                          product_id: selectedAddProduct.id,
                          quantity: addQuantity,
                          price_at_time: price,
                          selected_variation: selectedAddVariation || null,
                          products: {
                            name_es: selectedAddProduct.name_es,
                            image_url: selectedAddProduct.image_url,
                          },
                        };
                        setEditItems([...editItems, newItem as any]);
                        setAddProductModal(false);
                        setSelectedAddProduct(null);
                        setSelectedAddVariation(null);
                      }}
                      className="flex-1 py-2 bg-accent-mint text-bg-primary text-xs font-semibold rounded-lg hover:shadow-neon-mint transition-all"
                    >
                      {t("add") || "Agregar"}
                    </button>
                    <button type="button" onClick={() => setAddProductModal(false)}
                      className="px-3 py-2 bg-bg-primary text-text-secondary text-xs rounded-lg border border-border-subtle">
                      {t("cancel")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Modal de motivo de cancelación */}
      {cancelModalOrderId && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4" onClick={() => { setCancelModalOrderId(null); setCancelModalReason(""); }}>
          <div className="bg-bg-secondary border border-border-subtle rounded-xl p-5 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-semibold text-text-primary mb-3">{t("cancellationReason")}</h3>
            <textarea
              value={cancelModalReason}
              onChange={(e) => setCancelModalReason(e.target.value)}
              placeholder={t("cancellationReasonPlaceholder")}
              rows={3}
              className="w-full bg-bg-primary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint resize-none mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => { setCancelModalOrderId(null); setCancelModalReason(""); }}
                className="px-4 py-2 rounded-lg bg-bg-primary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold">{t("cancel")}</button>
              <button onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-lg bg-error text-white font-semibold hover:opacity-90 transition-all text-sm">{t("saveChanges")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
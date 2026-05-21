"use client";

import { useEffect, useState, useCallback } from "react";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import Modal from "@/components/admin/Modal";
import { Eye, RefreshCw } from "lucide-react";

interface OrderItem {
  id: number;
  quantity: number;
  price_at_time: number;
  products: {
    name_es: string;
    image_url?: string;
  };
}

interface Order {
  id: number;
  user_id: string;
  status: string;
  total: number;
  created_at: string;
  shipping_address: any;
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
}

export default function AdminOrdenes() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();
  const { theme } = useTheme();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const url = filter === "all" 
      ? "/api/admin/orders" 
      : `/api/admin/orders?status=${filter}`;
    
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      setOrders(data);
    } else {
      addToast("Error al cargar órdenes", "error");
    }
    setLoading(false);
  }, [filter, addToast]);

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
      addToast("Estado actualizado correctamente", "success");
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => prev ? { ...prev, status: newStatus } : null);
      }
    } else {
      addToast("Error al actualizar el estado", "error");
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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "Pendiente",
      processing: "Procesando",
      shipped: "Enviado",
      delivered: "Entregado",
      cancelled: "Cancelado",
    };
    return labels[status] || status;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-mono text-text-primary">Órdenes</h1>
        <div className="flex items-center gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-bg-secondary border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-mint"
          >
            <option value="all">Todas</option>
            <option value="pending">Pendientes</option>
            <option value="processing">Procesando</option>
            <option value="shipped">Enviadas</option>
            <option value="delivered">Entregadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
          <button
            onClick={fetchOrders}
            className="p-2 rounded-lg hover:bg-bg-secondary transition-colors"
            title="Actualizar"
          >
            <RefreshCw size={18} className="text-text-secondary" />
          </button>
        </div>
      </div>

      {/* Tabla de órdenes */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary">
                <th className="text-left p-3">ID</th>
                <th className="text-left p-3">Cliente</th>
                <th className="text-left p-3">Total</th>
                <th className="text-left p-3">Cupón</th>
                <th className="text-left p-3">Estado</th>
                <th className="text-left p-3">Fecha</th>
                <th className="text-left p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading && orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    Cargando órdenes...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    No se encontraron órdenes.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="border-b border-border-subtle hover:bg-bg-elevated/50 transition-colors">
                    <td className="p-3 font-mono text-accent-mint">#{order.id}</td>
                    <td className="p-3">
                      <div>
                        <p className="text-text-primary font-medium">{order.profiles?.full_name || "N/A"}</p>
                        {order.profiles?.phone && (
                          <p className="text-text-secondary text-xs">{order.profiles.phone}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-text-primary font-medium">${order.total.toFixed(2)}</td>
                    <td className="p-3">
                      {order.coupons ? (
                        <span className="text-accent-cyan font-mono text-xs">{order.coupons.code}</span>
                      ) : (
                        <span className="text-text-secondary">—</span>
                      )}
                    </td>
                    <td className="p-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="bg-transparent text-sm font-medium outline-none cursor-pointer"
                        style={{ color: getStatusColor(order.status) }}
                      >
                        <option value="pending">Pendiente</option>
                        <option value="processing">Procesando</option>
                        <option value="shipped">Enviado</option>
                        <option value="delivered">Entregado</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </td>
                    <td className="p-3 text-text-secondary text-xs">{formatDate(order.created_at)}</td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer"
                      >
                        <Eye size={16} className="text-accent-cyan" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de detalle */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Orden #${selectedOrder?.id}`}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Info del cliente */}
            <div className="bg-bg-primary rounded-xl p-4">
              <h3 className="font-semibold text-text-primary mb-3">Datos del cliente</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-text-secondary">Nombre</p>
                  <p className="text-text-primary">{selectedOrder.profiles?.full_name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-text-secondary">Teléfono</p>
                  <p className="text-text-primary">{selectedOrder.profiles?.phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-text-secondary">Estado</p>
                  <span className="font-medium" style={{ color: getStatusColor(selectedOrder.status) }}>
                    {getStatusLabel(selectedOrder.status)}
                  </span>
                </div>
              </div>
            </div>

            {/* Dirección de envío */}
            {selectedOrder.shipping_address && (
              <div className="bg-bg-primary rounded-xl p-4">
                <h3 className="font-semibold text-text-primary mb-3">Dirección de envío</h3>
                <div className="text-sm space-y-1">
                  {selectedOrder.shipping_address.address && (
                    <p className="text-text-primary">{selectedOrder.shipping_address.address}</p>
                  )}
                  <p className="text-text-secondary">
                    {[
                      selectedOrder.shipping_address.city,
                      selectedOrder.shipping_address.state,
                      selectedOrder.shipping_address.zip
                    ].filter(Boolean).join(", ")}
                  </p>
                  {selectedOrder.shipping_address.country && (
                    <p className="text-text-secondary">{selectedOrder.shipping_address.country}</p>
                  )}
                </div>
              </div>
            )}

            {/* Productos */}
            <div>
              <h3 className="font-semibold text-text-primary mb-3">Productos</h3>
              <div className="space-y-2">
                {selectedOrder.order_items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 bg-bg-primary rounded-lg p-3">
                    <img
                      src={
                        !item.products?.image_url ||
                        item.products?.image_url === "/images/placeholder-product.png" ||
                        item.products?.image_url === "/images/placeholder-product.svg"
                          ? theme === "dark"
                            ? "/images/placeholder-product-dark.jpg"
                            : "/images/placeholder-product-light.png"
                          : item.products.image_url
                      }
                      alt={item.products?.name_es}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <p className="text-text-primary text-sm">{item.products?.name_es}</p>
                      <p className="text-text-secondary text-xs">
                        Cantidad: {item.quantity} × ${item.price_at_time}
                      </p>
                    </div>
                    <p className="font-medium text-text-primary">
                      ${(item.quantity * item.price_at_time).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="bg-bg-primary rounded-xl p-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span>${selectedOrder.total.toFixed(2)}</span>
                </div>
                {selectedOrder.coupons && (
                  <div className="flex justify-between text-accent-cyan">
                    <span>Cupón: {selectedOrder.coupons.code}</span>
                    <span>
                      {selectedOrder.coupons.discount_type === "percentage"
                        ? `${selectedOrder.coupons.discount_value}%`
                        : `$${selectedOrder.coupons.discount_value}`}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-text-primary pt-2 border-t border-border-subtle">
                  <span>Total</span>
                  <span className="text-accent-mint">${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
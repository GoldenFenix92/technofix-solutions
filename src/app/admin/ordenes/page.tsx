"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/admin/Modal";
import FormField from "@/components/admin/FormField";
import { Eye, Search, Edit3, ShoppingBag, MapPin, Tag, Calendar, DollarSign } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/context/ToastContext";

interface Order {
  id: number;
  user_id: string;
  total: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  created_at: string;
  coupon_id: number | null;
  shipping_address: string | null;
  profiles?: {
    full_name: string | null;
  } | null;
}

interface OrderItem {
  id: number;
  quantity: number;
  product_id: number;
  products?: {
    name_es: string;
    price: number;
    image_url: string | null;
  } | null;
}

export default function AdminOrdenes() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingStatus, setEditingStatus] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<Order["status"]>("pending");
  const [loading, setLoading] = useState(false);
  const [itemsLoading, setItemsLoading] = useState(false);

  const supabase = createClient();

  const fetchOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*, profiles(full_name)")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    }
  }, [supabase]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const fetchOrderItems = async (orderId: number) => {
    try {
      setItemsLoading(true);
      const { data, error } = await supabase
        .from("order_items")
        .select("*, products(name_es, price, image_url)")
        .eq("order_id", orderId);

      if (!error && data) {
        setOrderItems(data as unknown as OrderItem[]);
      } else {
        setOrderItems([]);
      }
    } catch (err) {
      setOrderItems([]);
    } finally {
      setItemsLoading(false);
    }
  };

  const handleOpenDetails = async (order: Order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
    await fetchOrderItems(order.id);
  };

  const handleOpenStatus = (order: Order) => {
    setEditingStatus(order);
    setNewStatus(order.status);
    setShowStatusModal(true);
  };

  const handleSaveStatus = async () => {
    if (!editingStatus) return;
    setLoading(true);

    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", editingStatus.id);

    if (!error) {
      await fetchOrders();
      setShowStatusModal(false);
      setEditingStatus(null);
      addToast(`Estado del Pedido #${editingStatus.id} actualizado con éxito a "${translateStatus(newStatus)}"`, "success");
    } else {
      addToast(`Error al guardar estado: ${error.message}`, "error");
    }
    setLoading(false);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      String(order.id).includes(searchQuery) ||
      order.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.shipping_address?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-amber-500/10 text-amber-500 border border-amber-500/25";
      case "paid":
        return "bg-success/10 text-success border border-success/20";
      case "shipped":
        return "bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20";
      case "delivered":
        return "bg-emerald-500/10 text-emerald-500 border border-emerald-500/25";
      case "cancelled":
        return "bg-error/10 text-error border border-error/20";
      default:
        return "bg-text-secondary/10 text-text-secondary border border-border-subtle";
    }
  };

  const translateStatus = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "paid":
        return "Pagado";
      case "shipped":
        return "Enviado";
      case "delivered":
        return "Entregado";
      case "cancelled":
        return "Cancelado";
      default:
        return status;
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusOptions = [
    { value: "all", label: "Todos" },
    { value: "pending", label: "Pendientes" },
    { value: "paid", label: "Pagados" },
    { value: "shipped", label: "Enviados" },
    { value: "delivered", label: "Entregados" },
    { value: "cancelled", label: "Cancelados" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-mono text-text-primary">Órdenes</h1>
        <p className="text-text-secondary text-sm">Monitorea y actualiza los pedidos de los clientes.</p>
      </div>

      {/* Controles: Búsqueda y Filtros de Estado */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-secondary">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Buscar por ID, nombre de cliente o dirección..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-bg-secondary border border-border-subtle rounded-xl text-text-primary text-sm focus:border-accent-mint focus:outline-none transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-all cursor-pointer ${
                statusFilter === opt.value
                  ? "bg-accent-mint text-bg-primary border-accent-mint shadow-neon-mint"
                  : "bg-bg-secondary border-border-subtle text-text-secondary hover:text-text-primary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de órdenes */}
      <div className="bg-bg-secondary rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-text-secondary text-xs uppercase tracking-wider">
                <th className="text-left p-4">Pedido ID</th>
                <th className="text-left p-4">Cliente</th>
                <th className="text-left p-4">Fecha</th>
                <th className="text-left p-4">Total</th>
                <th className="text-left p-4">Estado</th>
                <th className="text-left p-4">Dirección de Envío</th>
                <th className="text-left p-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-text-secondary">
                    No se encontraron órdenes.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border-subtle hover:bg-bg-elevated/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-accent-mint">
                      #{order.id}
                    </td>
                    <td className="p-4 text-text-primary font-semibold">
                      {order.profiles?.full_name ?? "Usuario Anónimo"}
                    </td>
                    <td className="p-4 text-text-secondary text-xs">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="p-4 text-text-primary font-bold">
                      ${order.total}
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeClass(order.status)}`}>
                        {translateStatus(order.status)}
                      </span>
                    </td>
                    <td className="p-4 text-text-secondary max-w-[200px] truncate" title={order.shipping_address ?? ""}>
                      {order.shipping_address ?? "—"}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenDetails(order)}
                          className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer text-accent-mint"
                          title="Ver Detalles"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenStatus(order)}
                          className="p-1.5 rounded-lg hover:bg-bg-primary transition-colors cursor-pointer text-accent-cyan"
                          title="Cambiar Estado"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalles del Pedido */}
      <Modal isOpen={showDetailsModal} onClose={() => setShowDetailsModal(false)} title={`Detalle del Pedido #${selectedOrder?.id}`} size="lg">
        {selectedOrder && (
          <div className="space-y-6">
            {/* Cabecera del detalle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-bg-primary p-4 rounded-xl border border-border-subtle">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-secondary text-xs">
                  <Calendar size={14} />
                  <span>Realizado el: {formatDate(selectedOrder.created_at)}</span>
                </div>
                <div className="flex items-center gap-2 text-text-secondary text-xs">
                  <ShoppingBag size={14} />
                  <span>Cliente: <strong className="text-text-primary">{selectedOrder.profiles?.full_name ?? "Usuario Anónimo"}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-text-secondary text-xs">
                  <DollarSign size={14} />
                  <span>Total Pedido: <strong className="text-text-primary">${selectedOrder.total}</strong></span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-text-secondary text-xs">
                  <MapPin size={14} />
                  <span className="truncate">Dirección: <strong className="text-text-primary">{selectedOrder.shipping_address ?? "No especificada"}</strong></span>
                </div>
                {selectedOrder.coupon_id && (
                  <div className="flex items-center gap-2 text-text-secondary text-xs">
                    <Tag size={14} />
                    <span>Cupón Aplicado ID: <strong className="text-text-primary">{selectedOrder.coupon_id}</strong></span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-text-secondary text-xs">
                  <span>Estado actual: </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getStatusBadgeClass(selectedOrder.status)}`}>
                    {translateStatus(selectedOrder.status)}
                  </span>
                </div>
              </div>
            </div>

            {/* Listado de productos comprados */}
            <div>
              <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Productos en el pedido</h4>
              {itemsLoading ? (
                <div className="flex justify-center py-6">
                  <div className="w-8 h-8 border-2 border-accent-mint border-t-transparent rounded-full animate-spin" />
                </div>
              ) : orderItems.length === 0 ? (
                <p className="text-text-secondary text-sm text-center py-4">No se cargaron los productos del pedido.</p>
              ) : (
                <div className="border border-border-subtle rounded-xl overflow-hidden bg-bg-primary">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-border-subtle bg-bg-secondary text-text-secondary font-semibold uppercase">
                          <th className="p-3">Imagen</th>
                          <th className="p-3">Producto</th>
                          <th className="p-3">Precio Unitario</th>
                          <th className="p-3">Cantidad</th>
                          <th className="p-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderItems.map((item) => {
                          const product = item.products;
                          const subtotal = (product?.price ?? 0) * item.quantity;
                          return (
                            <tr key={item.id} className="border-b border-border-subtle hover:bg-bg-elevated/20 transition-colors">
                              <td className="p-3">
                                {product?.image_url ? (
                                  <img
                                    src={product.image_url}
                                    alt={product.name_es}
                                    className="w-10 h-10 object-cover rounded-lg border border-border-subtle bg-bg-primary"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-lg border border-border-subtle bg-bg-primary flex items-center justify-center text-text-secondary">
                                    <ShoppingBag size={16} />
                                  </div>
                                )}
                              </td>
                              <td className="p-3">
                                <span className="font-semibold text-text-primary">{product?.name_es ?? "Producto Eliminado"}</span>
                              </td>
                              <td className="p-3 text-text-secondary">
                                ${product?.price ?? 0}
                              </td>
                              <td className="p-3 text-text-primary font-semibold">
                                {item.quantity} ud.
                              </td>
                              <td className="p-3 text-right font-bold text-text-primary">
                                ${subtotal}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-border-subtle">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-xs font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Modificar Estado */}
      <Modal isOpen={showStatusModal} onClose={() => setShowStatusModal(false)} title="Actualizar Estado del Pedido" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-text-secondary">
            Modifica el estado logístico del Pedido <strong className="text-text-primary">#{editingStatus?.id}</strong>.
          </p>
          <FormField
            label="Estado del Pedido"
            name="newStatus"
            type="select"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as Order["status"])}
            options={[
              { value: "pending", label: "Pendiente (Esperando pago / confirmación)" },
              { value: "paid", label: "Pagado (Listándose para envío)" },
              { value: "shipped", label: "Enviado (Logística en ruta)" },
              { value: "delivered", label: "Entregado (Entregado al cliente)" },
              { value: "cancelled", label: "Cancelado (Orden nula)" },
            ]}
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border-subtle">
            <button
              onClick={() => setShowStatusModal(false)}
              className="px-4 py-2 rounded-lg bg-bg-secondary text-text-secondary hover:bg-bg-elevated transition-colors text-sm font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveStatus}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-accent-mint text-bg-primary font-semibold hover:shadow-neon-mint transition-all disabled:opacity-50 text-sm cursor-pointer"
            >
              {loading ? "Guardando..." : "Actualizar"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
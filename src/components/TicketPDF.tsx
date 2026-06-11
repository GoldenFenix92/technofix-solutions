import React from "react";
import { Document, Page, Text, View, StyleSheet, Font, Svg, Path, G } from "@react-pdf/renderer";
import { groupOrderItems } from "@/lib/order-items";

// Registrar fuente JetBrains Mono
Font.register({
  family: "JetBrains Mono",
  src: "https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxTOlOV.woff2",
});

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
    color: "#0f172a",
    backgroundColor: "#ffffff",
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#00a878",
    paddingBottom: 15,
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: "column",
  },
  header: {
    fontSize: 22,
    fontFamily: "JetBrains Mono",
    fontWeight: "bold",
    color: "#00a878",
  },
  slogan: {
    fontSize: 9,
    color: "#64748b",
    marginTop: 2,
  },
  headerRight: {
    textAlign: "right",
  },
  ticketNo: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#0f172a",
  },
  section: {
    marginBottom: 16,
  },
  title: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#00a878",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 3,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  label: {
    color: "#475569",
    width: "30%",
  },
  value: {
    color: "#0f172a",
    fontWeight: "bold",
    width: "70%",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 6,
  },
  tableHeader: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#475569",
    flex: 1,
  },
  tableCell: {
    fontSize: 10,
    flex: 1,
  },
  totalContainer: {
    marginTop: 15,
    borderTopWidth: 2,
    borderTopColor: "#00a878",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentMethod: {
    fontSize: 10,
    color: "#64748b",
  },
  total: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    fontSize: 8,
    color: "#94a3b8",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 8,
  },
});

interface OrderData {
  id: number;
  created_at: string;
  appointment_date: string | null;
  appointment_time: string | null;
  status: string;
  total: number;
  payment_method: string;
  shipping_address?: {
    fullName?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    phone?: string;
    service_type?: string;
  };
  order_items: Array<{
    quantity: number;
    price_at_time: number;
    products?: { name_es: string };
  }>;
  client: {
    full_name: string;
    email: string;
    phone: string;
  };
  coupons?: {
    code: string;
    discount_type: string;
    discount_value: number;
  } | null;
}

export default function TicketPDF({ order }: { order: OrderData }) {
  const addr = order.shipping_address || {};
  const isRemote = addr.service_type === "remote";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Cabecera con logo vectorial y datos */}
        <View style={styles.headerContainer}>
          <View style={[styles.headerLeft, { flexDirection: "row", alignItems: "center", gap: 10 }]}>
            <Svg width="40" height="30" viewBox="0 0 100 80">
              <G transform="translate(5, 2) scale(0.9)">
                <Path fill="#143029" stroke="#00F5A0" strokeWidth="3" strokeLinejoin="round" d="M 15,33 L 60,18 L 63,25 L 48,30 L 29,75 L 19,75 L 38,33 L 18,40 Z" />
                <Path fill="#143029" stroke="#00F5A0" strokeWidth="3" strokeLinejoin="round" d="M 46,38 L 76,28 L 78,34 L 59,40 L 55,50 L 69,45 L 71,51 L 53,57 L 45,75 L 35,75 L 52,36 Z" />
              </G>
            </Svg>
            <View>
              <Text style={{ fontSize: 18, fontWeight: "bold", color: "#00a878", fontFamily: "JetBrains Mono" }}>TECHNOFIX</Text>
              <Text style={{ fontSize: 8, letterSpacing: 2, color: "#475569", fontWeight: "bold", marginTop: -2 }}>SOLUTIONS</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.ticketNo}>TICKET #{order.id}</Text>
            <Text style={{ fontSize: 9, color: "#64748b" }}>
              Fecha: {new Date(order.created_at).toLocaleDateString("es-MX")}
            </Text>
          </View>
        </View>

        {/* Datos del cliente */}
        <View style={styles.section}>
          <Text style={styles.title}>Datos del cliente</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Nombre:</Text>
            <Text style={styles.value}>{order.client.full_name}</Text>
          </View>
          {order.client.email && (
            <View style={styles.row}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{order.client.email}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>Teléfono:</Text>
            <Text style={styles.value}>{addr.phone || order.client.phone || "N/A"}</Text>
          </View>
        </View>

        {/* Dirección de envío / Tipo de servicio */}
        <View style={styles.section}>
          <Text style={styles.title}>Dirección de Servicio</Text>
          {isRemote ? (
            <Text style={{ fontWeight: "bold", color: "#00a878" }}>SERVICIO REMOTO</Text>
          ) : addr.address ? (
            <Text>{addr.address}, {addr.city || ""}, {addr.state || ""} CP {addr.zip || ""}</Text>
          ) : (
            <Text>No especificada</Text>
          )}
        </View>

        {/* Cita */}
        {order.appointment_date && (
          <View style={styles.section}>
            <Text style={styles.title}>Detalles de la Cita</Text>
            <Text style={{ marginBottom: 2 }}>
              Fecha: {new Date(order.appointment_date + "T00:00:00").toLocaleDateString("es-MX", {
                weekday: "long", year: "numeric", month: "long", day: "numeric"
              })}
            </Text>
            <Text>Hora: {order.appointment_time}</Text>
          </View>
        )}

        {/* Productos */}
        <View style={styles.section}>
          <Text style={styles.title}>Productos / Servicios</Text>
          <View style={[styles.tableRow, { borderTopWidth: 1, borderTopColor: "#e2e8f0" }]}>
            <Text style={[styles.tableHeader, { flex: 2 }]}>Producto</Text>
            <Text style={styles.tableHeader}>Cant.</Text>
            <Text style={styles.tableHeader}>Precio</Text>
            <Text style={[styles.tableHeader, { textAlign: "right" }]}>Subtotal</Text>
          </View>
          {(() => {
            const { bundles, standalone } = groupOrderItems((order.order_items || []) as any);
            const rows: React.ReactElement[] = [];
            for (const item of standalone) {
              const price = Number(item.price_at_time) || 0;
              const subtotal = (item.quantity || 0) * price;
              const name = item.products?.name_es || item.name || "Producto/Servicio";
              rows.push(
                <View key={`s-${item.id}`} style={styles.tableRow}>
                  <Text style={[styles.tableCell, { flex: 2 }]}>{name}</Text>
                  <Text style={styles.tableCell}>{item.quantity}</Text>
                  <Text style={styles.tableCell}>${price.toFixed(2)}</Text>
                  <Text style={[styles.tableCell, { textAlign: "right" }]}>${subtotal.toFixed(2)}</Text>
                </View>
              );
            }
            for (const group of bundles) {
              const groupTotal = group.items.reduce((sum, si) => {
                const p = Number(si.price_at_time) || 0;
                return sum + (si.quantity || 0) * p;
              }, 0);
              rows.push(
                <View key={`b-${group.bundleId}`} style={[styles.tableRow, { backgroundColor: "#f0fdf4" }]}>
                  <Text style={[styles.tableCell, { flex: 2, fontWeight: "bold", fontSize: 10 }]}>PAQUETE: {group.bundleName}</Text>
                  <Text style={styles.tableCell}>1</Text>
                  <Text style={styles.tableCell}>${groupTotal.toFixed(2)}</Text>
                  <Text style={[styles.tableCell, { textAlign: "right", fontWeight: "bold" }]}>${groupTotal.toFixed(2)}</Text>
                </View>
              );
              for (const si of group.items) {
                const price = Number(si.price_at_time) || 0;
                const subtotal = (si.quantity || 0) * price;
                const name = si.products?.name_es || si.name || "Producto/Servicio";
                rows.push(
                  <View key={`bi-${si.id}`} style={[styles.tableRow, { paddingLeft: 15 }]}>
                    <Text style={[styles.tableCell, { flex: 2, fontSize: 9, color: "#64748b" }]}>{name}</Text>
                    <Text style={[styles.tableCell, { fontSize: 9, color: "#64748b" }]}>{si.quantity}</Text>
                    <Text style={[styles.tableCell, { fontSize: 9, color: "#64748b" }]}>${price.toFixed(2)}</Text>
                    <Text style={[styles.tableCell, { textAlign: "right", fontSize: 9, color: "#64748b" }]}>${subtotal.toFixed(2)}</Text>
                  </View>
                );
              }
            }
            return rows;
          })()}
        </View>

        <View style={styles.totalContainer}>
          <Text style={styles.paymentMethod}>
            Método de Pago: {order.payment_method === "cash" ? "Efectivo" : "Transferencia"}
          </Text>
          <View style={{ alignItems: "flex-end" }}>
            {order.coupons && (
              <Text style={{ fontSize: 10, color: "#0e7490", marginBottom: 2 }}>
                Cupón: {order.coupons.code} ({order.coupons.discount_type === "percentage" ? `${order.coupons.discount_value}%` : `-$${Number(order.coupons.discount_value).toFixed(2)}`})
              </Text>
            )}
            <Text style={styles.total}>Total: ${(Number(order.total) || 0).toFixed(2)}</Text>
          </View>
        </View>

        <Text style={styles.footer}>TechnoFix Solutions – ¡Gracias por tu confianza!</Text>
      </Page>
    </Document>
  );
}

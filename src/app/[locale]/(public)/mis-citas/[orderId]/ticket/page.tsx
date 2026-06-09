import { createClient } from "@/lib/supabase/server";
import { redirect } from "@/i18n/routing";
import TicketClient from "./TicketClient";

interface PageProps {
  params: Promise<{
    locale: string;
    orderId: string;
  }>;
}

export default async function TicketPage({ params }: PageProps) {
  const { locale, orderId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: `/login?redirect=/mis-citas/${orderId}/ticket`, locale });
  }

  // Obtener datos de la orden
  const { data: orderData } = await supabase
    .from("orders")
    .select("*")
    .eq("id", parseInt(orderId))
    .eq("user_id", user!.id)
    .single();

  if (!orderData) {
    return (
      <TicketClient
        initialOrder={null}
        initialItems={[]}
        initialProfile={null}
        initialCoupon={null}
      />
    );
  }

  // Obtener items de la orden
  const { data: itemsData } = await supabase
    .from("order_items")
    .select("*, products(name_es, image_url)")
    .eq("order_id", orderData.id);

  // Obtener perfil del cliente
  const { data: profileData } = await supabase
    .from("profiles")
    .select("full_name, phone")
    .eq("id", orderData.user_id)
    .single();

  const clientProfile = {
    full_name: profileData?.full_name || user!.email?.split("@")[0] || "N/A",
    email: user!.email || "N/A",
    phone: profileData?.phone || orderData.shipping_address?.phone || "N/A",
  };

  // Obtener datos del cupón si aplica
  let couponData = null;
  if (orderData.coupon_id) {
    const { data: cp } = await supabase
      .from("coupons")
      .select("code, discount_type, discount_value")
      .eq("id", orderData.coupon_id)
      .single();
    couponData = cp;
  }

  return (
    <TicketClient
      initialOrder={orderData}
      initialItems={itemsData || []}
      initialProfile={clientProfile}
      initialCoupon={couponData}
    />
  );
}

import { createClient } from "@/lib/supabase/server";
import { redirect } from "@/i18n/routing";
import MisCitasClient from "./MisCitasClient";

interface PageProps {
  params: Promise<{
    locale: string;
  }>;
}

export default async function MisCitasPage({ params }: PageProps) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: "/login?redirect=/mis-citas", locale });
  }

  let citas: any[] = [];
  let errorMsg: string | null = null;

  try {
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, appointment_date, appointment_time, appointment_slot_id, rescheduled, status, total, shipping_address, order_items(products(name_es)), hidden_by_user"
      )
      .eq("user_id", user!.id)
      .not("appointment_date", "is", null)
      .eq("hidden_by_user", false)
      .order("appointment_date", { ascending: false });

    if (error) {
      console.error("Error cargando citas en el servidor:", error);
      errorMsg = "No pudimos cargar tus citas. Intenta de nuevo.";
    } else {
      citas = data || [];
    }
  } catch (err) {
    console.error("Error inesperado en citas en el servidor:", err);
    errorMsg = "Ocurrió un error inesperado.";
  }

  return (
    <MisCitasClient
      initialCitas={citas}
      initialError={errorMsg}
      user={user}
    />
  );
}
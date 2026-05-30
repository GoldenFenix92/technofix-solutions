import { createClient } from "@/lib/supabase/server";
import { redirect } from "@/i18n/routing";
import PerfilClient from "./PerfilClient";

interface PageProps {
  params: Promise<{
    locale: string;
  }>;
}

export default async function PerfilPage({ params }: PageProps) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect({ href: "/login", locale });
  }

  // Obtener datos del perfil del usuario
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, avatar_url")
    .eq("id", user!.id)
    .single();

  const initialProfile = profile || {
    full_name: "",
    phone: "",
    avatar_url: "",
  };

  return (
    <PerfilClient
      initialProfile={initialProfile}
      user={user}
    />
  );
}
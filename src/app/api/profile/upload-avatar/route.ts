import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Obtener la sesión del usuario para garantizar que esté autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No se proporcionó ningún archivo" }, { status: 400 });
    }

    const fileExt = file.name.split(".").pop();
    // Guardar el avatar bajo el ID del usuario para orden y seguridad
    const fileName = `${user.id}/${uuidv4()}.${fileExt}`;

    // Usar el cliente con la clave de servicio (service_role) para saltarse las restricciones de RLS y buckets en Storage
    const serviceSupabase = createServiceClient();

    // Asegurarse de que el bucket de avatares exista y sea público
    await serviceSupabase.storage.createBucket("avatars", { public: true }).catch(() => {});

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data, error: uploadError } = await serviceSupabase.storage
      .from("avatars")
      .upload(fileName, buffer, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: publicUrlData } = serviceSupabase.storage
      .from("avatars")
      .getPublicUrl(data.path);

    return NextResponse.json({ url: publicUrlData.publicUrl });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

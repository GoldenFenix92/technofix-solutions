import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { v4 as uuidv4 } from "uuid";

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json({ error: "Error al procesar la solicitud" }, { status: 400 });
    }

    const file = formData.get("file") as File;

    if (!file || !file.size) {
      return NextResponse.json({ error: "No se proporcionó ningún archivo" }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "El archivo excede el tamaño máximo de 5MB" }, { status: 400 });
    }

    if (!ALLOWED_MIMES.includes(file.type)) {
      return NextResponse.json({ error: "Tipo de archivo no soportado. Use JPEG, PNG, WebP, GIF o AVIF" }, { status: 400 });
    }

    const fileExt = file.type.split("/")[1] || "jpg";
    const fileName = `${user.id}/${uuidv4()}.${fileExt}`;

    // Usar service_client para operaciones de Storage (necesario para upsert y crear bucket)
    const serviceSupabase = createServiceClient();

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
      console.error("[upload-avatar] Error al subir:", uploadError.message);
      return NextResponse.json({ error: "Error al subir el avatar" }, { status: 500 });
    }

    const { data: publicUrlData } = serviceSupabase.storage
      .from("avatars")
      .getPublicUrl(data.path);

    return NextResponse.json({ url: publicUrlData.publicUrl });
  } catch (err) {
    console.error("[upload-avatar] Error interno:", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

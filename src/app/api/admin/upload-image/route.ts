import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { v4 as uuidv4 } from "uuid";
import { verifyAdminAccess } from "@/lib/api-auth";

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  const authError = await verifyAdminAccess(request);
  if (authError) return authError;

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

  const supabase = createServiceClient();
  const fileExt = file.type.split("/")[1] || "jpg";
  const fileName = `${uuidv4()}.${fileExt}`;

  // Asegurarse de que el bucket exista y sea público
  await supabase.storage.createBucket("product-images", { public: true }).catch(() => {});

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      console.error("[upload-image] Error al subir:", error.message);
      return NextResponse.json({ error: "Error al subir la imagen" }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(data.path);

    return NextResponse.json({ url: publicUrlData.publicUrl });
  } catch (err) {
    console.error("[upload-image] Error interno:", err);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

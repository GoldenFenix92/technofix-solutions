import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createServerClient } from "@supabase/ssr";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject } = body;

    if (!name || !email || !subject) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 });
    }

    // Intentar obtener usuario autenticado
    let userId: string | null = null;
    try {
      const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            getAll() { return request.cookies.getAll(); },
            setAll() {},
          },
        }
      );
      const { data: { user } } = await supabase.auth.getUser();
      if (user) userId = user.id;
    } catch {
      // Usuario no autenticado — continuar sin user_id
    }

    const serviceClient = createServiceClient();
    const insertData: Record<string, unknown> = { name, email, subject, status: "pending" };
    if (userId) insertData.user_id = userId;

    const { data, error } = await serviceClient
      .from("error_reports")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error("[ErrorReport] Error al insertar:", error);
      return NextResponse.json({ error: "Error al enviar el reporte" }, { status: 500 });
    }

    return NextResponse.json({ success: true, report: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

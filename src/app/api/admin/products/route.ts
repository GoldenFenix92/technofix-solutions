import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyAdminAccess } from "@/lib/api-auth";
import { apiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const itemType = searchParams.get("type");

    const supabase = createServiceClient();
    let query = supabase
      .from("products")
      .select("*, categories!category_id(name_es, name_en), product_categories(category_id, categories(name_es, name_en))")
      .order("created_at", { ascending: false });

    if (itemType === "service" || itemType === "product") {
      query = query.eq("item_type", itemType);
    }

    const { data, error } = await query;

    if (error) return apiError(error, "AdminProducts GET", 500, "admin.errors.internalServerError");
    return NextResponse.json(data);
  } catch (err: any) {
    return apiError(err, "AdminProducts GET", 500, "admin.errors.internalServerError");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const { category_ids, ...productData } = body;

    // Guardar fallback de la primera categoría para mantener compatibilidad total
    const fallbackCategoryId = category_ids && category_ids.length > 0 ? category_ids[0] : null;
    productData.category_id = fallbackCategoryId;
    productData.item_type = productData.item_type === "product" ? "product" : "service";
    if (Array.isArray(productData.images)) {
      productData.images = productData.images.filter(Boolean);
      productData.image_url = productData.images[0] || productData.image_url || null;
    }

    const { data, error } = await supabase.from("products").insert(productData).select().single();
    if (error) return apiError(error, "AdminProducts POST", 500, "admin.errors.internalServerError");

    // Sincronizar categorías en la tabla puente
    if (category_ids && Array.isArray(category_ids) && category_ids.length > 0) {
      const productCategories = category_ids.map((catId: number) => ({
        product_id: data.id,
        category_id: catId
      }));
      const { error: syncError } = await supabase.from("product_categories").insert(productCategories);
      if (syncError) console.error("Error sincronizando categorías del producto:", syncError);
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err: any) {
    return apiError(err, "AdminProducts POST", 500, "admin.errors.internalServerError");
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const supabase = createServiceClient();
    const body = await request.json();
    const id = body.id;
    const { category_ids, ...productData } = body;
    delete productData.id;
    delete productData.categories;
    delete productData.product_categories;

    // Guardar fallback de la primera categoría para mantener compatibilidad total
    if (category_ids !== undefined) {
      const fallbackCategoryId = category_ids && category_ids.length > 0 ? category_ids[0] : null;
      productData.category_id = fallbackCategoryId;
    }
    if (Array.isArray(productData.images)) {
      productData.images = productData.images.filter(Boolean);
      productData.image_url = productData.images[0] || productData.image_url || null;
    }

    const { data, error } = await supabase
      .from("products")
      .update(productData)
      .eq("id", id)
      .select()
      .single();

    if (error) return apiError(error, "AdminProducts PUT", 500, "admin.errors.internalServerError");

    // Sincronizar categorías en la tabla puente
    if (category_ids && Array.isArray(category_ids)) {
      await supabase.from("product_categories").delete().eq("product_id", id);
      if (category_ids.length > 0) {
        const productCategories = category_ids.map((catId: number) => ({
          product_id: id,
          category_id: catId
        }));
        const { error: syncError } = await supabase.from("product_categories").insert(productCategories);
        if (syncError) console.error("Error sincronizando categorías del producto:", syncError);
      }
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return apiError(err, "AdminProducts PUT", 500, "admin.errors.internalServerError");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authError = await verifyAdminAccess(request);
    if (authError) return authError;

    const { id } = await request.json();
    const supabase = createServiceClient();
    const { error } = await supabase.from("products").update({ active: false }).eq("id", id);
    if (error) return apiError(error, "AdminProducts DELETE", 500, "admin.errors.internalServerError");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return apiError(err, "AdminProducts DELETE", 500, "admin.errors.internalServerError");
  }
}

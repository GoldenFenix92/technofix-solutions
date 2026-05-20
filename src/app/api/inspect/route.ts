import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  try {
    const supabase = createServiceClient();
    
    // Select one row from profiles to see its structure
    const { data: profilesData } = await supabase.from("profiles").select("*").limit(1);
    const profileKeys = profilesData && profilesData.length > 0 ? Object.keys(profilesData[0]) : [];

    // Select one row from orders to see its structure
    const { data: ordersData } = await supabase.from("orders").select("*").limit(1);
    const orderKeys = ordersData && ordersData.length > 0 ? Object.keys(ordersData[0]) : [];

    return NextResponse.json({
      profiles: {
        keys: profileKeys,
        sample: profilesData?.[0] || null
      },
      orders: {
        keys: orderKeys,
        sample: ordersData?.[0] || null
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

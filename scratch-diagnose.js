import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const envPath = path.resolve('.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[key] = value.trim();
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
  const { data: orders, error } = await supabase.from('orders').select('*');
  console.log("Orders count:", orders?.length, "Error:", error);
  if (orders && orders.length > 0) {
    console.log("Sample order:", orders[0]);
  }

  // Check profiles for the order user_id
  if (orders && orders.length > 0) {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', orders[0].user_id).single();
    console.log("Profile for order 0:", profile);
  }

  // Perform the complex select
  const { data: complexOrders, error: complexError } = await supabase
    .from("orders")
    .select(`
      *,
      profiles:user_id (full_name, email, phone),
      coupons (code, discount_type, discount_value),
      order_items (
        id,
        quantity,
        price_at_time,
        products (name_es, image_url)
      )
    `)
    .order("created_at", { ascending: false });
    
  console.log("Complex Orders Error:", complexError);
  console.log("Complex Orders Count:", complexOrders?.length);
}

run();

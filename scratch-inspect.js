import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Parse .env.local
const envPath = path.resolve('.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.substring(1, value.length - 1);
    }
    env[key] = value.trim();
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
  console.log("--- PROFILES STRUCTURE ---");
  const { data: profiles, error: pErr } = await supabase.from('profiles').select('*').limit(1);
  if (pErr) console.error(pErr);
  else console.log(profiles[0] ? Object.keys(profiles[0]) : "No data", profiles[0]);

  console.log("--- ORDERS STRUCTURE ---");
  const { data: orders, error: oErr } = await supabase.from('orders').select('*').limit(1);
  if (oErr) console.error(oErr);
  else console.log(orders[0] ? Object.keys(orders[0]) : "No data", orders[0]);

  console.log("--- ORDER ITEMS STRUCTURE ---");
  const { data: orderItems, error: oiErr } = await supabase.from('order_items').select('*').limit(1);
  if (oiErr) console.error(oiErr);
  else console.log(orderItems[0] ? Object.keys(orderItems[0]) : "No data", orderItems[0]);
}

run();

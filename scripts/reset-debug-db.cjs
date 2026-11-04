// ============================================================
// Script para vaciar y repoblar la base de datos technofix-debug
// ============================================================
// USO:
//   1. Configura .env.local con tus credenciales de Supabase Debug
//   2. node scripts/reset-debug-db.cjs
//
// Requiere en .env.local:
//   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto-debug.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
// ============================================================
/* eslint-disable @typescript-eslint/no-require-imports */
const { createClient } = require('@supabase/supabase-js');
const { readFileSync, existsSync } = require('fs');
const { resolve } = require('path');

// Cargar .env.local manualmente (sin dependencia dotenv)
const envPath = resolve(__dirname, '..', '.env.local');
if (existsSync(envPath)) {
  const envContent = readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) return;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  });
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('\n❌ ERROR: Falta configurar las variables de entorno.');
  console.error('   Asegúrate de tener un archivo .env.local en la raíz del proyecto con:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto-debug.supabase.co');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key');
  console.error('');
  console.error('   Crea tu propio proyecto en https://supabase.com y ejecuta schema.sql antes de este script.\n');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const SLEEP_MS = 200;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// ============================================================
// 1. VACIAR TABLAS (orden inverso de dependencias)
// ============================================================
async function deleteAll(table) {
  const BASE = `${SUPABASE_URL}/rest/v1`;
  const HEADERS = {
    'apikey': SERVICE_ROLE_KEY,
    'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    'Content-Type': 'application/json',
  };

  const intIdTables = ['favorites', 'notifications', 'order_items', 'orders',
    'coupons', 'bundle_items', 'bundles', 'products',
    'categories', 'appointment_slots', 'payment_settings',
    'external_products', 'admin_keys', 'master_keys'];

  const uuidIdTables = ['coupon_usages'];

  let url;
  if (intIdTables.includes(table)) {
    url = `${BASE}/${table}?id=gte.0`;
  } else if (uuidIdTables.includes(table)) {
    url = `${BASE}/${table}?id=neq.00000000-0000-0000-0000-000000000000`;
  } else if (table === 'product_categories') {
    url = `${BASE}/${table}?product_id=gte.0`;
  } else if (table === 'bundle_categories') {
    url = `${BASE}/${table}?bundle_id=gte.0`;
  } else if (table === 'notification_reads') {
    url = `${BASE}/${table}?user_id=neq.00000000-0000-0000-0000-000000000000`;
  } else {
    url = `${BASE}/${table}?id=gte.0`;
  }

  try {
    const resp = await fetch(url, { method: 'DELETE', headers: HEADERS });
    if (!resp.ok && resp.status !== 204) {
      const text = await resp.text();
      console.error(`  ⚠️ Error deleting ${table}: ${resp.status} ${text}`);
    } else {
      console.log(`  ✅ ${table} — vaciado`);
    }
  } catch (err) {
    console.error(`  ⚠️ Error deleting ${table}: ${err.message}`);
  }
  await sleep(SLEEP_MS);
}

async function emptyDatabase() {
  console.log('\n🧹 VACIANDO BASE DE DATOS...\n');

  const tables = [
    'favorites',
    'notification_reads',
    'notifications',
    'coupon_usages',
    'order_items',
    'orders',
    'coupons',
    'bundle_items',
    'bundle_categories',
    'bundles',
    'product_categories',
    'products',
    'categories',
    'appointment_slots',
    'payment_settings',
    'external_products',
    'admin_keys',
    'master_keys',
  ];

  for (const table of tables) {
    process.stdout.write(`  → ${table}...`);
    await deleteAll(table);
  }
  console.log('\n✅ Base de datos vaciada correctamente\n');
}

// ============================================================
// 2. INSERTAR CATEGORÍAS
// ============================================================
async function insertCategories() {
  console.log('📁 Insertando categorías...');
  const categories = [
    { slug: 'activacion-digital', name_es: 'Activación Digital', name_en: 'Digital Activation' },
    { slug: 'servicio-remoto', name_es: 'Servicio Remoto', name_en: 'Remote Service' },
    { slug: 'servicio-presencial', name_es: 'Servicio Presencial', name_en: 'In-person Service' },
    { slug: 'respaldos', name_es: 'Respaldos', name_en: 'Backup' },
    { slug: 'hardware-accesorios', name_es: 'Hardware y Accesorios', name_en: 'Hardware & Accessories' },
  ];

  for (const cat of categories) {
    const { error } = await supabase.from('categories').upsert(cat, { onConflict: 'slug', ignoreDuplicates: false });
    if (error) console.error(`  ⚠️ Error insertando categoría ${cat.slug}:`, error.message);
    else console.log(`  ✅ ${cat.slug}`);
  }
  await sleep(SLEEP_MS);
  return getCategoryMap();
}

async function getCategoryMap() {
  const { data, error } = await supabase.from('categories').select('id, slug');
  if (error) throw new Error(`Error obteniendo categorías: ${error.message}`);
  const map = {};
  data.forEach(c => { map[c.slug] = c.id; });
  return map;
}

// ============================================================
// 3. INSERTAR SERVICIOS Y PRODUCTOS PROPIOS (TECHNOFIX)
// ============================================================
async function insertProducts(catMap) {
  console.log('\n📦 Insertando servicios y productos TechnoFix...');

  const products = [
    {
      slug: 'activacion-office-2024',
      name_es: 'Activación Microsoft Office 2024 LTSC',
      name_en: 'Microsoft Office 2024 LTSC Activation',
      description_es: 'Activación por clave OEM (se vincula a la placa madre de por vida) o por parche (instalación inmediata).',
      description_en: 'OEM Key Activation (linked to motherboard for life) or Patch (immediate installation).',
      price: 700.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['activacion-digital'],
      has_variations: true,
      variations: JSON.stringify([{"id":"parche1","name_es":"Parche","name_en":"Patch","price_modifier":450}]),
      tag_shipping_es: 'Envío Máximo 1 Semana', tag_shipping_en: 'Max delivery: 1 week',
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'activacion-office-2021',
      name_es: 'Activación Microsoft Office 2021 LTSC',
      name_en: 'Microsoft Office 2021 LTSC Activation',
      description_es: 'Activación por clave OEM o parche.',
      description_en: 'OEM Key or Patch activation.',
      price: 600.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['activacion-digital'],
      has_variations: true,
      variations: JSON.stringify([{"id":"parche2","name_es":"Parche","name_en":"Patch","price_modifier":450}]),
      tag_shipping_es: 'Envío Máximo 1 Semana', tag_shipping_en: 'Max delivery: 1 week',
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'activacion-windows-11',
      name_es: 'Activación Windows 11 (Cualquier Versión)',
      name_en: 'Windows 11 Activation (Any Version)',
      description_es: 'Activación del SO mediante clave OEM vinculada a la tarjeta madre (de por vida).',
      description_en: 'OS activation via OEM key linked to motherboard (lifetime).',
      price: 900.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['activacion-digital'],
      has_variations: true,
      variations: JSON.stringify([{"id":"patch11","name_es":"Parche","name_en":"Patch","price_modifier":498}]),
      tag_shipping_es: 'Envío Máximo 1 Semana', tag_shipping_en: 'Max delivery: 1 week',
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'activacion-windows-10',
      name_es: 'Activación Windows 10 (Cualquier Versión)',
      name_en: 'Windows 10 Activation (Any Version)',
      description_es: 'Activación del SO mediante clave OEM. Incluye servicio a domicilio o remoto.',
      description_en: 'OS activation via OEM key. Includes on-site or remote service.',
      price: 800.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['activacion-digital'],
      has_variations: true,
      variations: JSON.stringify([{"id":"patch10","name_es":"Parche","name_en":"Patch","price_modifier":500}]),
      tag_shipping_es: 'Envío Máximo 1 Semana', tag_shipping_en: 'Max delivery: 1 week',
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'respaldo-archivos-5gb',
      name_es: 'Respaldo de Archivos (5 GB - 1 Mes en la Nube)',
      name_en: 'File Backup (5 GB - 1 Month Cloud)',
      description_es: 'Respaldo y/o rescate de archivos hacia almacenamiento externo o nuestra nube.',
      description_en: 'Backup and/or file recovery to external storage or our cloud.',
      price: 20.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['respaldos'],
      has_variations: true,
      variations: JSON.stringify([
        {"id":"25gb","name_es":"Máximo 25 GB","name_en":"Max 25 GB","price_modifier":100},
        {"id":"50gb","name_es":"Máximo 50 GB","name_en":"Max 50 GB","price_modifier":200},
        {"id":"75gb","name_es":"Máximo 75 GB","name_en":"Max 75 GB","price_modifier":298},
        {"id":"100gb","name_es":"100 GB o Más","name_en":"100 GB or More","price_modifier":500}
      ]),
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Inmediata', tag_return_en: 'Immediate',
      active: true
    },
    {
      slug: 'ensamble-cpu-laptop',
      name_es: 'Ensamble de CPU y Laptop',
      name_en: 'CPU and Laptop Assembly',
      description_es: 'Ensamble completo o parcial de piezas físicas del CPU y/o laptop.',
      description_en: 'Complete or partial assembly of CPU and/or laptop physical components.',
      price: 400.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['servicio-presencial'],
      has_variations: true,
      variations: JSON.stringify([
        {"id":"cot2","name_es":"Cotización (Hasta 2 Pzas)","name_en":"Quote (Up to 2 pcs)","price_modifier":100},
        {"id":"cot3","name_es":"Cotización (3 Pzas o Más)","name_en":"Quote (3+ pcs)","price_modifier":250},
        {"id":"ens2","name_es":"Cotización y Ensambles (Hasta 2 Pzas)","name_en":"Quote & Assembly (Up to 2 pcs)","price_modifier":400},
        {"id":"ens3","name_es":"Cotización y Ensambles (3 Pzas o Más)","name_en":"Quote & Assembly (3+ pcs)","price_modifier":900}
      ]),
      tag_shipping_es: 'Envío Máximo 1 Semana', tag_shipping_en: 'Max delivery: 1 week',
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'mantenimiento-digital',
      name_es: 'Mantenimiento Digital',
      name_en: 'Digital Maintenance',
      description_es: 'Limpieza del software (SO en general), instalación y/o actualizaciones.',
      description_en: 'Software cleanup (general OS), installation and/or updates.',
      price: 450.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['servicio-remoto'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Semana', tag_warranty_en: '1 Week Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'mantenimiento-hardware',
      name_es: 'Mantenimiento de Hardware (Limpieza Física)',
      name_en: 'Hardware Maintenance (Physical Cleaning)',
      description_es: 'Limpieza del hardware y cambio de pasta térmica.',
      description_en: 'Hardware cleaning and thermal paste replacement.',
      price: 650.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['servicio-presencial'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'actualizacion-controladores',
      name_es: 'Actualización de Controladores',
      name_en: 'Driver Update',
      description_es: 'Actualización e instalación de controladores del SO y software.',
      description_en: 'OS and software driver updates and installations.',
      price: 500.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['servicio-remoto'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'instalacion-antivirus',
      name_es: 'Instalación de Antivirus y Seguridad',
      name_en: 'Antivirus & Security Installation',
      description_es: 'Instalación y configuración de software de seguridad y antivirus.',
      description_en: 'Security software and antivirus installation & configuration.',
      price: 350.00, original_price: null, stock: 50,
      item_type: 'service',
      category_id: catMap['servicio-remoto'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Inmediata', tag_return_en: 'Immediate',
      active: true
    },
    {
      slug: 'formateo-windows',
      name_es: 'Formateo e Instalación de Windows',
      name_en: 'Windows Format & Installation',
      description_es: 'Formateo completo e instalación limpia del sistema operativo Windows.',
      description_en: 'Full format and clean Windows OS installation.',
      price: 550.00, original_price: 700.00, stock: 50,
      item_type: 'service',
      category_id: catMap['servicio-presencial'],
      has_variations: true,
      variations: JSON.stringify([{"id":"backup","name_es":"Con Respaldo de Archivos","name_en":"With File Backup","price_modifier":200}]),
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Mes', tag_warranty_en: '1 Month Warranty',
      tag_return_es: 'Devolución 1-3 Días', tag_return_en: 'Returns 1-3 Days',
      active: true
    },
    {
      slug: 'diagnostico-equipo',
      name_es: 'Diagnóstico de Equipo',
      name_en: 'Equipment Diagnosis',
      description_es: 'Diagnóstico completo de hardware y software para detectar fallas.',
      description_en: 'Full hardware and software diagnosis to detect issues.',
      price: 250.00, original_price: null, stock: 100,
      item_type: 'service',
      category_id: catMap['servicio-remoto'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: null, tag_shipping_en: null,
      tag_warranty_es: 'Garantía de 1 Semana', tag_warranty_en: '1 Week Warranty',
      tag_return_es: 'Inmediata', tag_return_en: 'Immediate',
      active: true
    },
    // --- PRODUCTOS PROPIOS DE TECHNOFIX (item_type: 'product') ---
    {
      slug: 'ssd-nvme-kingston-1tb-tf',
      images: [
        '/images/placeholder-product-dark.webp',
        '/images/placeholder-product-light.webp',
        '/Fondo TechnoFix.png',
      ],
      image_url: '/images/placeholder-product-dark.webp',
      name_es: 'SSD NVMe Kingston NV2 1TB PCIe 4.0',
      name_en: 'Kingston NV2 1TB PCIe 4.0 NVMe SSD',
      description_es: 'Unidad de estado sólido M.2 NVMe PCIe 4.0 de alta velocidad (hasta 3500 MB/s) vendida directamente por TechnoFix Solutions.',
      description_en: 'High-speed M.2 NVMe PCIe 4.0 solid state drive (up to 3500 MB/s) sold directly by TechnoFix Solutions.',
      price: 1150.00, original_price: 1390.00, stock: 15,
      item_type: 'product',
      category_id: catMap['hardware-accesorios'],
      has_variations: true,
      variations: JSON.stringify([{"id":"ssd1tb-inst","name_es":"Con Instalación y Clonación","name_en":"With Installation & Cloning","price_modifier":1450}]),
      tag_shipping_es: 'Entrega Inmediata', tag_shipping_en: 'Immediate Delivery',
      tag_warranty_es: 'Garantía 1 Año TechnoFix', tag_warranty_en: '1 Year TechnoFix Warranty',
      tag_return_es: 'Devolución 7 Días', tag_return_en: '7-Day Returns',
      active: true
    },
    {
      slug: 'kit-memoria-ram-ddr4-16gb-tf',
      images: [
        '/images/placeholder-product-light.webp',
        '/images/placeholder-product-dark.webp',
        '/Fondo TechnoFix Portrait.png',
      ],
      image_url: '/images/placeholder-product-light.webp',
      name_es: 'Memoria RAM DDR4 16GB (2x8GB) 3200MHz Fury Beast',
      name_en: 'DDR4 16GB (2x8GB) 3200MHz Fury Beast RAM Kit',
      description_es: 'Kit de memoria RAM DDR4 de alto rendimiento con disipador térmico, vendido directamente desde inventario TechnoFix.',
      description_en: 'High-performance DDR4 RAM kit with heatspreader, sold directly from TechnoFix inventory.',
      price: 890.00, original_price: 1050.00, stock: 20,
      item_type: 'product',
      category_id: catMap['hardware-accesorios'],
      has_variations: false,
      variations: '[]',
      tag_shipping_es: 'Entrega Inmediata', tag_shipping_en: 'Immediate Delivery',
      tag_warranty_es: 'Garantía 1 Año TechnoFix', tag_warranty_en: '1 Year TechnoFix Warranty',
      tag_return_es: 'Devolución 7 Días', tag_return_en: '7-Day Returns',
      active: true
    }
  ];

  for (const p of products) {
    const { error } = await supabase.from('products').upsert(p, { onConflict: 'slug', ignoreDuplicates: false });
    if (error) console.error(`  ⚠️ Error insertando producto ${p.slug}:`, error.message);
    else console.log(`  ✅ [${p.item_type}] ${p.slug}`);
  }
  await sleep(SLEEP_MS);
  return getProductMap();
}

async function getProductMap() {
  const { data, error } = await supabase.from('products').select('id, slug');
  if (error) throw new Error(`Error obteniendo productos: ${error.message}`);
  const map = {};
  data.forEach(p => { map[p.slug] = p.id; });
  return map;
}

// ============================================================
// 3b. INSERTAR PRODUCTOS EXTERNOS (AFILIADOS)
// ============================================================
async function insertExternalProducts() {
  console.log('\n🌐 Insertando productos externos (tiendas asociadas)...');
  const externalProducts = [
    {
      slug: 'bocina-portatil-bluetooth-aiwa-boombox-ipx6-con-tws-130w-aw-h51bt',
      name_es: 'Bocina Portátil Bluetooth Aiwa Boombox IPX6 Con TWS 130W AW-H51BT',
      name_en: 'Aiwa Boombox IPX6 Portable Bluetooth Speaker With TWS 130W AW-H51BT',
      description_es: '¡Vive la fiesta donde quieras! El parlante boombox AIWA AW-H51BT te envuelve con 130W de potencia vibrante, conectividad TWS para el doble de energía, hasta 10 horas de ritmo imparable y resistencia IPX6 que desafía el agua.',
      description_en: 'Experience the party wherever you go! The AIWA AW-H51BT boombox speaker envelops you with 130W of vibrant power, TWS connectivity for double the energy, up to 10 hours of nonstop rhythm, and IPX6 water resistance.',
      price: 2709.00,
      original_price: 4395.91,
      image_url: null,
      external_url: 'https://meli.la/12cE2f7',
      store_name: 'mercadolibre',
      store_product_id: 'MLM4433158654',
      sync_enabled: true,
      active: true,
    },
  ];

  for (const ep of externalProducts) {
    const { error } = await supabase.from('external_products').upsert(ep, { onConflict: 'slug', ignoreDuplicates: false });
    if (error) console.error(`  ⚠️ Error insertando producto externo ${ep.slug}:`, error.message);
    else console.log(`  ✅ [external] ${ep.slug}`);
  }
  await sleep(SLEEP_MS);
}

// ============================================================
// 4. INSERTAR RELACIONES PRODUCTO-CATEGORÍA
// ============================================================
async function insertProductCategories(prodMap, catMap) {
  console.log('\n🔗 Insertando relaciones producto-categoría...');

  await supabase.from('product_categories').upsert(
    { product_id: prodMap['activacion-office-2024'], category_id: catMap['activacion-digital'] },
    { onConflict: 'product_id, category_id', ignoreDuplicates: true }
  );

  for (const catSlug of ['servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['activacion-office-2024'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const catSlug of ['activacion-digital', 'servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['activacion-office-2021'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const catSlug of ['activacion-digital', 'servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['activacion-windows-11'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const catSlug of ['activacion-digital', 'servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['activacion-windows-10'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const catSlug of ['respaldos', 'servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['respaldo-archivos-5gb'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  await supabase.from('product_categories').upsert(
    { product_id: prodMap['ensamble-cpu-laptop'], category_id: catMap['servicio-presencial'] },
    { onConflict: 'product_id, category_id', ignoreDuplicates: true }
  );

  for (const catSlug of ['servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['mantenimiento-digital'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  await supabase.from('product_categories').upsert(
    { product_id: prodMap['mantenimiento-hardware'], category_id: catMap['servicio-presencial'] },
    { onConflict: 'product_id, category_id', ignoreDuplicates: true }
  );

  for (const catSlug of ['servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['actualizacion-controladores'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const catSlug of ['servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['instalacion-antivirus'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  await supabase.from('product_categories').upsert(
    { product_id: prodMap['formateo-windows'], category_id: catMap['servicio-remoto'] },
    { onConflict: 'product_id, category_id', ignoreDuplicates: true }
  );

  for (const catSlug of ['servicio-remoto', 'servicio-presencial']) {
    await supabase.from('product_categories').upsert(
      { product_id: prodMap['diagnostico-equipo'], category_id: catMap[catSlug] },
      { onConflict: 'product_id, category_id', ignoreDuplicates: true }
    );
  }

  for (const prodSlug of ['ssd-nvme-kingston-1tb-tf', 'kit-memoria-ram-ddr4-16gb-tf']) {
    if (prodMap[prodSlug] && catMap['hardware-accesorios']) {
      await supabase.from('product_categories').upsert(
        { product_id: prodMap[prodSlug], category_id: catMap['hardware-accesorios'] },
        { onConflict: 'product_id, category_id', ignoreDuplicates: true }
      );
    }
  }

  console.log('  ✅ Relaciones insertadas');
  await sleep(SLEEP_MS);
}

// ============================================================
// 5. INSERTAR CUPONES
// ============================================================
async function insertCoupons() {
  console.log('\n🏷️ Insertando cupones...');
  const coupons = [
    { code: 'DEMO10', discount_type: 'percentage', discount_value: 10, min_order_amount: 0, valid_from: new Date().toISOString(), valid_until: new Date(Date.now() + 60*24*60*60*1000).toISOString(), usage_limit: 100, max_uses_per_user: 1, active: true },
    { code: 'DEMO20', discount_type: 'percentage', discount_value: 20, min_order_amount: 100, valid_from: new Date().toISOString(), valid_until: new Date(Date.now() + 30*24*60*60*1000).toISOString(), usage_limit: 50, max_uses_per_user: 1, active: true },
    { code: 'DEMOFREE', discount_type: 'fixed', discount_value: 50, min_order_amount: 200, valid_from: new Date().toISOString(), valid_until: new Date(Date.now() + 15*24*60*60*1000).toISOString(), usage_limit: 10, max_uses_per_user: 1, active: true },
  ];

  for (const c of coupons) {
    const { error } = await supabase.from('coupons').upsert(c, { onConflict: 'code', ignoreDuplicates: false });
    if (error) console.error(`  ⚠️ Error insertando cupón ${c.code}:`, error.message);
    else console.log(`  ✅ ${c.code}`);
  }
  await sleep(SLEEP_MS);
}

// ============================================================
// 6. INSERTAR BUNDLES
// ============================================================
async function insertBundles() {
  console.log('\n🎁 Insertando bundles...');
  const bundles = [
    { name_es: 'Paquete Premium Remoto', name_en: 'Premium Remote Package', slug: 'paquete-premium-remoto',
      description_es: 'Actualización y activación del SO + Office + controladores. Incluye claves OEM originales.',
      description_en: 'OS update & activation + Office + drivers. Includes original OEM keys.',
      price: 1800.00, original_price: 2100.00 },
    { name_es: 'Paquete Limpieza Completa', name_en: 'Complete Cleaning Package', slug: 'paquete-limpieza-completa',
      description_es: 'Limpieza digital + limpieza física de hardware y cambio de pasta térmica.',
      description_en: 'Digital cleanup + physical hardware cleaning and thermal paste replacement.',
      price: 950.00, original_price: 1100.00 },
  ];

  for (const b of bundles) {
    const { error } = await supabase.from('bundles').upsert(b, { onConflict: 'slug', ignoreDuplicates: false });
    if (error) console.error(`  ⚠️ Error insertando bundle ${b.slug}:`, error.message);
    else console.log(`  ✅ ${b.slug}`);
  }
  await sleep(SLEEP_MS);
  return getBundleMap();
}

async function getBundleMap() {
  const { data, error } = await supabase.from('bundles').select('id, slug');
  if (error) throw new Error(`Error obteniendo bundles: ${error.message}`);
  const map = {};
  data.forEach(b => { map[b.slug] = b.id; });
  return map;
}

// ============================================================
// 7. INSERTAR CATEGORÍAS DE BUNDLES
// ============================================================
async function insertBundleCategories(bundleMap, catMap) {
  console.log('\n🔗 Insertando categorías de bundles...');
  const relations = [
    { bundle_id: bundleMap['paquete-premium-remoto'], category_id: catMap['servicio-remoto'] },
    { bundle_id: bundleMap['paquete-limpieza-completa'], category_id: catMap['servicio-presencial'] },
  ];

  for (const r of relations) {
    await supabase.from('bundle_categories').upsert(r, { onConflict: 'bundle_id, category_id', ignoreDuplicates: true });
  }
  console.log('  ✅ Categorías de bundles insertadas');
  await sleep(SLEEP_MS);
}

// ============================================================
// 8. INSERTAR ITEMS DE BUNDLES
// ============================================================
async function insertBundleItems(bundleMap, prodMap) {
  console.log('\n📋 Insertando items de bundles...');
  const items = [
    { bundle_id: bundleMap['paquete-premium-remoto'], product_id: prodMap['actualizacion-controladores'], quantity: 1 },
    { bundle_id: bundleMap['paquete-premium-remoto'], product_id: prodMap['activacion-windows-11'], quantity: 1 },
    { bundle_id: bundleMap['paquete-premium-remoto'], product_id: prodMap['activacion-office-2024'], quantity: 1 },
    { bundle_id: bundleMap['paquete-limpieza-completa'], product_id: prodMap['mantenimiento-digital'], quantity: 1 },
    { bundle_id: bundleMap['paquete-limpieza-completa'], product_id: prodMap['mantenimiento-hardware'], quantity: 1 },
  ];

  for (const item of items) {
    const { error } = await supabase.from('bundle_items').insert(item);
    if (error && !error.message.includes('duplicate')) console.error(`  ⚠️ Error:`, error.message);
  }
  console.log('  ✅ Items de bundles insertados');
  await sleep(SLEEP_MS);
}

// ============================================================
// 9. INSERTAR SLOTS DE CITAS
// ============================================================
async function insertAppointmentSlots() {
  console.log('\n📅 Insertando slots de citas (08:00-20:00)...');
  const timeBlocks = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
  const slots = [];
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dow = d.getDay();
    if (dow >= 1 && dow <= 5) {
      for (const start of timeBlocks) {
        const endHour = parseInt(start) + 2;
        slots.push({
          date: d.toISOString().split('T')[0],
          start_time: start,
          end_time: `${endHour.toString().padStart(2, '0')}:00`,
          source: 'default'
        });
      }
    }
  }

  let count = 0;
  for (const s of slots) {
    const { error } = await supabase.from('appointment_slots').upsert(
      { ...s, is_active: true },
      { onConflict: 'date, start_time', ignoreDuplicates: true }
    );
    if (!error) count++;
    if (error && !error.message.includes('duplicate')) console.error(`  ⚠️ Error:`, error.message);
  }
  console.log(`  ✅ ${count} slots de citas insertados`);
  await sleep(SLEEP_MS);
}

// ============================================================
// 10. CONFIGURACIÓN DE PAGOS
// ============================================================
async function insertPaymentSettings() {
  console.log('\n💳 Insertando configuración de pagos...');
  const { error } = await supabase.from('payment_settings').upsert({
    id: 1,
    bank_name: 'Banco Demo',
    account_holder: 'Usuario Demo',
    interbank_key: '000000000000000000',
    min_percentage: 50.00,
    accept_cash: true,
    accept_stripe: true,
    coupons_enabled: true
  }, { onConflict: 'id' });
  if (error && !error.message.includes('duplicate')) console.error(`  ⚠️ Error:`, error.message);
  else console.log('  ✅ Configuración de pagos insertada (Stripe + Efectivo + Cupones activos)');
  await sleep(SLEEP_MS);
}

// ============================================================
// 11. NOTIFICACIÓN DE PRUEBA
// ============================================================
async function insertNotification() {
  console.log('\n🔔 Insertando notificación de prueba...');
  const { error } = await supabase.from('notifications').insert({
    type: 'general',
    title_es: '¡Bienvenido a TechnoFix!',
    title_en: 'Welcome to TechnoFix!',
    body_es: 'Gracias por probar nuestra plataforma.',
    body_en: 'Thank you for trying our platform.',
    message: ''
  });
  if (error && !error.message.includes('duplicate')) console.error(`  ⚠️ Error:`, error.message);
  else console.log('  ✅ Notificación insertada');
  await sleep(SLEEP_MS);
}

// ============================================================
// 12. CREAR / ACTUALIZAR USUARIOS DE PRUEBA Y PERFILES
// ============================================================
async function ensureTestUsersAndProfiles() {
  console.log('\n👤 Verificando y sincronizando usuarios de prueba...');

  const testUsers = [
    {
      email: 'admin@technofix.com',
      password: 'TechnoFix2024!',
      full_name: 'Administrador Test',
      role: 'admin',
      phone: '+52 55 1234 5678',
    },
    {
      email: 'cliente@technofix.com',
      password: 'TechnoFix2024!',
      full_name: 'Usuario Test',
      role: 'customer',
      phone: '+52 55 8765 4321',
    },
  ];

  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    console.error('  ⚠️ Error listando usuarios auth:', listErr.message);
    return;
  }

  const existingUsers = listData?.users || [];

  for (const tu of testUsers) {
    let existing = existingUsers.find(u => u.email === tu.email);
    let userId;

    if (!existing) {
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email: tu.email,
        password: tu.password,
        email_confirm: true,
        user_metadata: { full_name: tu.full_name },
      });
      if (createErr) {
        console.error(`  ⚠️ Error creando ${tu.email}:`, createErr.message);
        continue;
      }
      userId = created.user.id;
      console.log(`  ✅ Usuario creado: ${tu.email} (${userId})`);
    } else {
      userId = existing.id;
      const { error: updateAuthErr } = await supabase.auth.admin.updateUserById(userId, {
        password: tu.password,
        email_confirm: true,
        user_metadata: { full_name: tu.full_name },
      });
      if (updateAuthErr) {
        console.error(`  ⚠️ Error actualizando auth ${tu.email}:`, updateAuthErr.message);
      } else {
        console.log(`  ✅ Auth sincronizado y email confirmado: ${tu.email} (${userId})`);
      }
    }

    const { error: profErr } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: tu.full_name,
      role: tu.role,
      phone: tu.phone,
    }, { onConflict: 'id' });

    if (profErr) console.error(`  ⚠️ Error actualizando perfil ${tu.email}:`, profErr.message);
    else console.log(`  ✅ Perfil actualizado: ${tu.email} [rol: ${tu.role}]`);
  }

  await sleep(SLEEP_MS);
}

// ============================================================
// 13. CLAVE MAESTRA
// ============================================================
async function insertMasterKey() {
  console.log('\n🔑 Insertando clave maestra...');
  
  const { error } = await supabase.rpc('set_master_key', {
    plain_password: 'TechnoFixDebug2026!'
  });

  if (error) {
    console.error(`  ⚠️ Error insertando clave maestra:`, error.message);
  } else {
    console.log('  ✅ Clave maestra insertada');
  }
  await sleep(SLEEP_MS);
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log('============================================');
  console.log('  TECHNOFIX DEBUG DB - RESET & SEED');
  console.log('============================================');

  // Paso 1: Vaciar
  await emptyDatabase();

  // Paso 2: Categorías
  const catMap = await insertCategories();

  // Paso 3: Servicios y Productos TechnoFix
  const prodMap = await insertProducts(catMap);

  // Paso 3b: Productos externos
  await insertExternalProducts();

  // Paso 4: Product-Category relations
  await insertProductCategories(prodMap, catMap);

  // Paso 5: Cupones
  await insertCoupons();

  // Paso 6: Bundles
  const bundleMap = await insertBundles();

  // Paso 7: Bundle categories
  await insertBundleCategories(bundleMap, catMap);

  // Paso 8: Bundle items
  await insertBundleItems(bundleMap, prodMap);

  // Paso 9: Slots
  await insertAppointmentSlots();

  // Paso 10: Payment settings
  await insertPaymentSettings();

  // Paso 11: Notification
  await insertNotification();

  // Paso 12: Usuarios de prueba y Perfiles
  await ensureTestUsersAndProfiles();

  // Paso 13: Clave Maestra
  await insertMasterKey();

  console.log('\n============================================');
  console.log('  ✅ RESET COMPLETADO CON ÉXITO');
  console.log('============================================');
}

main().catch(err => {
  console.error('\n❌ Error fatal:', err);
  process.exit(1);
});

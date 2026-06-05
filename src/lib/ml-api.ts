let cachedToken: { access_token: string; expires_at: number } | null = null;

const ML_AUTH_URL = "https://api.mercadolibre.com/oauth/token";
const ML_API_URL = "https://api.mercadolibre.com";

function getClientId() {
  const id = process.env.ML_CLIENT_ID;
  if (!id) throw new Error("ML_CLIENT_ID no configurado");
  return id;
}

function getClientSecret() {
  const secret = process.env.ML_CLIENT_SECRET;
  if (!secret) throw new Error("ML_CLIENT_SECRET no configurado");
  return secret;
}

function getRefreshToken() {
  const token = process.env.ML_REFRESH_TOKEN;
  if (!token) throw new Error("ML_REFRESH_TOKEN no configurado. Visita /api/ml-callback para obtenerlo.");
  return token;
}

async function refreshAccessToken(): Promise<string> {
  const params = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: getClientId(),
    client_secret: getClientSecret(),
    refresh_token: getRefreshToken(),
  });

  const res = await fetch(ML_AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params,
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error renovando token ML: ${res.status} ${err}`);
  }

  const data = await res.json();
  cachedToken = {
    access_token: data.access_token,
    expires_at: Date.now() + data.expires_in * 1000 - 60000,
  };

  if (data.refresh_token) {
    process.env.ML_REFRESH_TOKEN = data.refresh_token;
  }

  return data.access_token;
}

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expires_at) {
    return cachedToken.access_token;
  }
  return refreshAccessToken();
}

export interface MLItemData {
  id: string;
  title: string;
  price: number;
  original_price: number | null;
  currency_id: string;
  available_quantity: number;
  permalink: string;
  thumbnail: string;
  pictures: { url: string }[];
}

const ITEM_DOMAINS: Record<string, string> = {
  MLM: "mercadolibre.com.mx",
  MLA: "mercadolibre.com.ar",
  MLB: "mercadolivre.com.br",
  MLC: "mercadolibre.cl",
  MLCO: "mercadolibre.com.co",
  MLPE: "mercadolibre.com.pe",
  MLU: "mercadolibre.com.uy",
  MLEC: "mercadolibre.com.ec",
  MLBO: "mercadolibre.com.bo",
  MLCR: "mercadolibre.co.cr",
  MLDO: "mercadolibre.com.do",
  MLSV: "mercadolibre.com.sv",
  MLGT: "mercadolibre.com.gt",
  MLHN: "mercadolibre.hn",
  MLNI: "mercadolibre.com.ni",
  MLPA: "mercadolibre.com.pa",
  MLPY: "mercadolibre.com.py",
  MLVE: "mercadolibre.com.ve",
};

function getSiteForItem(itemId: string): string {
  for (const [prefix, domain] of Object.entries(ITEM_DOMAINS)) {
    if (itemId.startsWith(prefix)) return domain;
  }
  return "mercadolibre.com.mx";
}

function buildProductUrl(itemId: string): string {
  return `https://www.${getSiteForItem(itemId)}/p/${itemId}`;
}

function extractJsonLd(html: string): Record<string, any> | null {
  const regex = /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    try {
      const data = JSON.parse(match[1].trim());
      if (data["@type"] === "Product" || data["@type"] === "ItemPage") {
        return data;
      }
    } catch {}
  }
  return null;
}

function extractPriceFromHtml(html: string): number | null {
  const patterns = [
    /"price"\s*:\s*([\d.]+)/,
    /"amount"\s*:\s*([\d.]+)/,
    /andes-money-amount__fraction[^>]*>([^<]+)</,
  ];
  for (const pat of patterns) {
    const m = html.match(pat);
    if (m) {
      const val = parseFloat(m[1].replace(/[,.]/g, (_, i, s) => (s.indexOf(".") < i ? "" : ".")).replace(/[^0-9.]/g, ""));
      if (!isNaN(val) && val > 0) return val;
    }
  }
  return null;
}

function extractOriginalPriceFromHtml(html: string): number | null {
  const patterns = [
    /"original_price"\s*:\s*([\d.]+)/,
    /andes-money-amount--previous[^>]*>.*?andes-money-amount__fraction[^>]*>([^<]+)</,
  ];
  for (const pat of patterns) {
    const m = html.match(pat);
    if (m) {
      const val = parseFloat(m[1].replace(/[,.]/g, (_, i, s) => (s.indexOf(".") < i ? "" : ".")).replace(/[^0-9.]/g, ""));
      if (!isNaN(val) && val > 0) return val;
    }
  }
  return null;
}

function extractCurrency(html: string): string {
  const m = html.match(/"priceCurrency"\s*:\s*"([^"]+)"/) || html.match(/"currencyId"\s*:\s*"([^"]+)"/);
  return m ? m[1] : "MXN";
}

function extractTitle(html: string): string {
  const m = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)
    || html.match(/<title>([^<]+)<\/title>/i);
  return m ? m[1].trim() : "";
}

function extractImage(html: string): string {
  const m = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
  return m ? m[1] : "";
}

const SCRAPE_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
};

export async function getItemData(
  itemId: string,
  externalUrl?: string
): Promise<MLItemData> {
  const url = externalUrl || buildProductUrl(itemId);

  const res = await fetch(url, { headers: SCRAPE_HEADERS });

  if (!res.ok) {
    throw new Error(`Error al obtener la página del producto [${res.status}]`);
  }

  const html = await res.text();

  const ld = extractJsonLd(html);

  const title = ld?.name || extractTitle(html);
  let price = ld?.offers?.price ?? null;
  let originalPrice = ld?.offers?.highPrice ?? null;

  if (!price || price <= 0) {
    price = extractPriceFromHtml(html);
  }
  if (!originalPrice || originalPrice <= 0) {
    originalPrice = extractOriginalPriceFromHtml(html);
  }

  const currency = ld?.offers?.priceCurrency || extractCurrency(html);

  let image = "";
  if (ld?.image) {
    image = Array.isArray(ld.image) ? ld.image[0] : ld.image;
  }
  if (!image) {
    image = extractImage(html);
  }

  if (!title || !price || price <= 0) {
    throw new Error(
      "No se pudo obtener el precio del producto. Mercado Libre bloqueó la solicitud (posible protección anti-bot). " +
      "Intenta de nuevo más tarde o actualiza el precio manualmente."
    );
  }

  return {
    id: itemId,
    title,
    price,
    original_price: originalPrice || null,
    currency_id: currency,
    available_quantity: 1,
    permalink: url,
    thumbnail: image,
    pictures: image ? [{ url: image }] : [],
  };
}

export function extractItemId(url: string): string | null {
  const patterns = [
    /mercadolibre\.com\.(?:mx|ar|cl|co|br|pe|ec|uy|bo|cR|do|sv|gt|hn|ni|pa|py|ve)\/[^\s]*(ML[A-Z]{1,3}\d{7,15})/i,
    /mercadolibre\.com\.(?:mx|ar|cl|co|br|pe|ec|uy|bo|cR|do|sv|gt|hn|ni|pa|py|ve)\/[^\s]*\/p\/(ML[A-Z]{1,3}\d{7,15})/i,
    /meli\.la\/([A-Za-z0-9]+)/i,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

export function detectStore(url: string): { store: string; productId: string | null } {
  if (/mercadolibre\.com\.(?:mx|ar|cl|co|br|pe|ec|uy|bo|cR|do|sv|gt|hn|ni|pa|py|ve)/i.test(url)) {
    return { store: "mercadolibre", productId: extractItemId(url) };
  }
  if (/amazon\.com/i.test(url)) {
    const match = url.match(/\/dp\/([A-Z0-9]{10})/i) || url.match(/\/gp\/product\/([A-Z0-9]{10})/i);
    return { store: "amazon", productId: match?.[1] || null };
  }
  return { store: "other", productId: null };
}

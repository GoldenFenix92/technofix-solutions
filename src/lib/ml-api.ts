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

export async function getItemData(itemId: string): Promise<MLItemData> {
  const res = await fetch(`${ML_API_URL}/items/${itemId}`);

  if (!res.ok) {
    if (res.status === 403) {
      const token = await getAccessToken();
      const authedRes = await fetch(`${ML_API_URL}/items/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!authedRes.ok) {
        const err = await authedRes.text();
        throw new Error(`ML API error [${authedRes.status}] para item ${itemId}: ${err}`);
      }
      return authedRes.json();
    }
    const err = await res.text();
    throw new Error(`ML API error [${res.status}] para item ${itemId}: ${err}`);
  }

  return res.json();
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

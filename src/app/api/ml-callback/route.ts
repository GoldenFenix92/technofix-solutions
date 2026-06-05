import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function base64URLEncode(buffer: Buffer): string {
  return buffer
    .toString("base64url");
}

function generateCodeVerifier(): string {
  return base64URLEncode(crypto.randomBytes(32));
}

function generateCodeChallenge(verifier: string): string {
  return base64URLEncode(crypto.createHash("sha256").update(verifier).digest());
}

function generateState(): string {
  return base64URLEncode(crypto.randomBytes(16));
}

function buildAuthPage(clientId: string, redirectUri: string, codeChallenge: string, state: string): string {
  const authUrl = `https://auth.mercadolibre.com.mx/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&code_challenge=${codeChallenge}&code_challenge_method=S256&state=${state}`;

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>ML Auth - TechnoFix</title>
<style>
  body{font-family:system-ui;background:#0a0a0f;color:#e0e0e0;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
  .card{background:#1a1a2e;border:1px solid #00f5a0;border-radius:16px;padding:32px;max-width:520px;width:90%;text-align:center}
  h1{color:#00f5a0;font-size:1.25rem;margin:0 0 12px}
  p{color:#a0a0b0;font-size:0.875rem;line-height:1.5;margin:0 0 20px}
  a{display:inline-block;padding:12px 24px;background:#00f5a0;color:#0a0a0f;border-radius:10px;text-decoration:none;font-weight:700;font-size:0.875rem}
</style>
</head>
<body>
<div class="card">
  <h1>🔗 Conectar con Mercado Libre</h1>
  <p>Para activar la sincronización automática de precios, autoriza la app de TechnoFix en Mercado Libre.</p>
  <a href="${authUrl}">Autorizar en Mercado Libre →</a>
</div>
</body>
</html>`;
}

function buildSuccessPage(data: any): string {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>ML Auth - Completado</title>
<style>
  body{font-family:system-ui;background:#0a0a0f;color:#e0e0e0;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}
  .card{background:#1a1a2e;border:1px solid #00f5a0;border-radius:16px;padding:32px;max-width:560px;width:90%}
  h1{color:#00f5a0;font-size:1.25rem;margin:0 0 12px}
  h2{color:#ffd700;font-size:0.9rem;margin:20px 0 8px}
  p{color:#a0a0b0;font-size:0.8rem;line-height:1.5;margin:0 0 8px}
  code{display:block;background:#0a0a0f;border:1px solid #ffd700;border-radius:8px;padding:12px;font-size:0.7rem;word-break:break-all;margin:8px 0}
  .warning{background:#332200;border:1px solid #ffd700;border-radius:8px;padding:12px;font-size:0.75rem;color:#ffd700;margin:16px 0}
  .success{color:#00f5a0;font-weight:700;font-size:0.9rem}
</style>
</head>
<body>
<div class="card">
  <h1>✅ Autorización completada</h1>
  <p class="success">Conexión con Mercado Libre establecida correctamente.</p>

  <h2>📋 Copia este REFRESH TOKEN a tu .env.local</h2>
  <p>Este token permite que el sistema renueve el acceso automáticamente. <strong>Guárdalo de forma segura, solo se muestra una vez.</strong></p>
  <code>ML_REFRESH_TOKEN=${data.refresh_token}</code>

  <div class="warning">
    ⚠️ Agrega esta línea a tu archivo <code>.env.local</code>:
    <code>ML_REFRESH_TOKEN=${data.refresh_token}</code>
    <p style="margin-top:8px">Luego reinicia el servidor para que el cambio surta efecto.</p>
  </div>

  <h2>🔍 Vistas previas del token de acceso</h2>
  <p><strong>Access Token</strong> (válido 6 horas, se renueva solo):</p>
  <code>${data.access_token.substring(0, 50)}...</code>
  <p><strong>Expira en:</strong> ${data.expires_in} segundos</p>
</div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const state = searchParams.get("state");
  const clientId = process.env.ML_CLIENT_ID;
  const clientSecret = process.env.ML_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new Response(
      `ML_CLIENT_ID y ML_CLIENT_SECRET deben estar configurados en .env.local`,
      { status: 500 }
    );
  }

  const redirectUri = `${request.nextUrl.origin}/api/ml-callback`;

  if (error) {
    return new Response(
      `Error de autorización de Mercado Libre: ${error}. ${searchParams.get("error_description") || ""}`,
      { status: 400 }
    );
  }

  if (!code) {
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);
    const stateToken = generateState();

    const response = new Response(
      buildAuthPage(clientId, redirectUri, codeChallenge, stateToken),
      {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );

    response.headers.set(
      "Set-Cookie",
      `ml_code_verifier=${codeVerifier}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`
    );
    response.headers.append(
      "Set-Cookie",
      `ml_state=${stateToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`
    );

    return response;
  }

  try {
    const cookies = request.cookies;
    const codeVerifier = cookies.get("ml_code_verifier")?.value;

    if (!codeVerifier) {
      return new Response(
        "La sesión ha expirado. Vuelve a iniciar el proceso desde /api/ml-callback",
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    const res = await fetch("https://api.mercadolibre.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });

    if (!res.ok) {
      const err = await res.text();
      return new Response(`Error intercambiando código: ${res.status} ${err}`, { status: 500 });
    }

    const data = await res.json();

    const response = new Response(buildSuccessPage(data), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });

    response.headers.set(
      "Set-Cookie",
      "ml_code_verifier=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
    );

    return response;
  } catch (err: any) {
    return new Response(`Error interno: ${err.message}`, { status: 500 });
  }
}

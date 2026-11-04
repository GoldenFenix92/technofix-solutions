<div align="center">
  <img src="public/images/logo-dark.svg" alt="TechnoFix Solutions" width="420" />
  <br/><br/>
  <p><em>Plataforma de comercio electrónico con estética cyberpunk — servicios técnicos, paquetes promocionales y productos de tiendas externas</em></p>

  <!-- Badges -->
  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4.5-black?logo=next.js&style=flat" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react&style=flat" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&style=flat" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?logo=tailwindcss&style=flat" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&style=flat" alt="Supabase" />
    <img src="https://img.shields.io/badge/Stripe-6772E5?logo=stripe&style=flat" alt="Stripe" />
    <img src="https://img.shields.io/badge/Zustand-5.0-443E38?logo=react&style=flat" alt="Zustand" />
    <img src="https://img.shields.io/badge/next--intl-4.14-007BFF?logo=icloud&style=flat" alt="next-intl" />
    <img src="https://img.shields.io/badge/PDF-@react--pdf-EC1C24?style=flat" alt="PDF Generation" />
    <img src="https://img.shields.io/badge/license-MIT-green?style=flat" alt="MIT License" />
  </p>
</div>

---

## ✨ Características

### 🛍️ Catálogo y Ventas
- **Servicios Técnicos** — Catálogo completo de servicios con descripciones detalladas, precios y variaciones (ej: 5GB, 10GB, Ilimitado)
- **Paquetes Promocionales** — Bundles con múltiples productos, descuento acumulado y etiquetas personalizables
- **Productos TechnoFix (Venta Directa)** — Catálogo de productos físicos vendidos directamente por TechnoFix Solutions con galería reel multi-imagen (flechas al pasar el cursor en la tarjeta y miniaturas en detalle) y checkout local/Stripe
- **Productos Externos** — Catálogo de productos con enlaces a tiendas externas (Mercado Libre, Amazon) diferenciados por un separador visual en `/productos`. Incluye sincronización automática de precios vía web scraping
- **Página de Promociones** — Vista unificada de todos los productos con descuento (servicios, paquetes y externos) con filtros por categoría
- **Multi-Categorías** — Productos y paquetes pueden pertenecer a múltiples categorías simultáneamente mediante tablas puente
- **Favoritos** — Sistema de favoritos para productos externos con gestión optimista desde la UI

### 🛒 Carrito y Checkout
- **Carrito persistente** con Zustand + localStorage — soporta múltiples variantes del mismo producto
- **Cupones de descuento** convalidación por usuario, límites globales, uso máximo por persona y exclusividad
- **Selección de cita** con calendario interactivo y slots de disponibilidad
- **Checkout inteligente**: validación condicional de campos según tipo de servicio (remoto vs presencial)
- **Expansión automática de bundles**: al crear una orden con paquetes, se expanden automáticamente a sus productos individuales respetando las FK de base de datos
- **WhatsApp**: notificación al técnico con comentarios del cliente incluidos en el mensaje
- **Múltiples métodos de pago**: Transferencia, Efectivo, PayPal y Mercado Pago (configurables desde admin)

### 👤 Usuarios y Autenticación
- **Autenticación segura** con Supabase Auth (email + contraseña y Google OAuth)
- **Verificación de email obligatoria** con bloqueo de sesión si no está confirmado
- **Perfil de usuario** con avatar recortable (círculo, WebP automático)
- **Recuperación de contraseña** con flujo completo y medidor de fortaleza
- **Notificaciones en tiempo real** con polling cada 30 segundos y campana de notificaciones

### 🔧 Panel de Administración
- **Dashboard** con métricas resumen (productos, órdenes, usuarios, cupones, paquetes, citas)
- **CRUD completo** de servicios, productos propios (`/admin/productos`), paquetes, productos externos (`/admin/productos-externos`), cupones (con botón de habilitación/deshabilitación global e individual que oculta cupones en la web pública), notificaciones y categorías
- **Gestión de usuarios** con reseteo de contraseña desde el panel
- **Gestión de órdenes** con cambio de estado, edición de productos/citas/dirección, recálculo automático de total, PDF descargable y ocultación
- **Gestión de citas** con asignación masiva de slots (rango, días laborables, fin de semana)
- **Analíticas web** (`/admin/analiticas`) — Page views, visitantes únicos, top páginas, eventos y tasas de conversión con auto-refresh y cancelación de carga
- **Panel de Base de Datos** — Consola SQL, navegador de tablas, exportación DDL/DML, scripts de administración y queries predefinidas
- **Protección estricta por llaves dinámicas** (Panel BD) + contraseña maestra bloqueada en producción (solo Debug)
- **Auditoría de almacenamiento** con detección de archivos huérfanos
- **Exportación de imágenes PNG** promocionales (9:16 y 16:9) con código QR integrado para servicios, paquetes y productos externos

### 🖼️ Diseño y UX
- **Tema cyberpunk** con modo claro/oscuro, efectos neón (verde menta, cyan, magenta) y glassmorphism
- **Completamente responsive** — móvil, tablet y escritorio
- **Internacionalización (i18n)** — Español e inglés con 27 namespaces modulares. `Link`, `useRouter` y `usePathname` desde `@/i18n/routing`, nunca de `next/link` o `next/navigation`
- **Bloqueador de orientación** PortraitGuard para móviles
- **Soporte remoto TeamViewer** con banner condicional en checkout y PDF
- **Footer minimalista** con solo copyright, términos, privacidad y contacto

### 📄 Documentos y PDF
- **Generación de tickets PDF** con `@react-pdf/renderer`, tipografía JetBrains Mono y detección de servicio remoto
- **Página de términos y condiciones (LFPDPPP)** conforme a la ley mexicana de protección de datos

### 🔒 Seguridad
- **Row Level Security (RLS)** en todas las tablas transaccionales
- **Middleware unificado** con protección de rutas (perfil, checkout, admin)
- **CSRF** — Validación Origin/Referer en endpoints administrativos
- **Rate limiting** persistente vía RPC de Supabase (fail-closed en producción, best-effort en desarrollo)
- **Validación MIME** y límite de tamaño en subida de imágenes
- **Timing-safe** comparación de contraseña maestra (`crypto.timingSafeEqual`)
- **Error handling seguro** — `apiError()` oculta detalles internos al cliente

---

## ⚡ Stack Tecnológico

| Capa | Tecnología |
|---|---|
| **Framework** | Next.js 16.4.5 (App Router, Turbopack) |
| **UI** | React 19.3.1 |
| **Lenguaje** | TypeScript 5 |
| **Estilos** | Tailwind CSS v4.3 + PostCSS |
| **Base de Datos** | Supabase (PostgreSQL + Auth + Storage) |
| **Pagos** | Stripe (Hosted Checkout + Webhooks) |
| **Estado** | Zustand 5.0.16 con persistencia localStorage |
| **i18n** | next-intl 4.14 (27 namespaces, ES/EN) |
| **Analíticas** | Custom (analytics_events en Supabase + /api/analytics/track) |
| **Iconos** | Lucide React 16 |
| **PDF** | @react-pdf/renderer 4.9 |
| **QR** | qrcode 1.5 + html-to-image 1.11 |

---

## 🚀 Instalación Rápida

### Requisitos
- [Node.js ≥ 22](https://nodejs.org) (`.nvmrc` incluido para nvm)
- Cuenta gratuita en [Supabase](https://supabase.com)

### 1. Clonar e instalar
```bash
git clone https://github.com/GoldenFenix92/web-technofix-solutions.git
cd web-technofix-solutions
npm install
```
> `npm install` ejecuta automáticamente el script `postinstall` que verifica la existencia de `.env.local`.

### 2. Configurar variables de entorno
```bash
copy .env.example .env.local
```

Edita `.env.local` con las credenciales de **tu** proyecto Supabase:

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto (Project Settings → API → Project URL) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública anónima (Project Settings → API → Anon Key) |
| `SUPABASE_SERVICE_ROLE_KEY` | Clave administrativa (⚠️ mantener secreta) |
| `STRIPE_SECRET_KEY` | Clave secreta de Stripe (⚠️ mantener secreta) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clave publicable de Stripe |
| `STRIPE_WEBHOOK_SECRET` | Secreto del webhook de Stripe |
| `NEXT_PUBLIC_SITE_URL` | URL del sitio (para sitemap/robots, default: `http://localhost:3000`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Opcional — ID de Google Analytics 4 |

### 3. Crear tu proyecto Supabase
1. Ve a [Supabase Dashboard](https://supabase.com/dashboard) → **New Project**
2. Nómbralo (ej: `technofix-dev-tunombre`) y elige una región cercana
3. Espera el aprovisionamiento (~2 min)
4. Copia las credenciales a `.env.local`

### 4. Crear las tablas
Ejecuta el contenido de `supabase/schema.sql` en el **SQL Editor** de tu proyecto Supabase. Esto crea:
- 18 tablas públicas con RLS, políticas e índices (incluyendo `analytics_events`)
- Funciones RPC (`execute_sql`, `check_user_exists`, `increment_rate_limit`, `preserve_role_on_update`, `insert_analytics_event`, `create_order`, `use_coupon`)
- Triggers automáticos (perfil al registrarse, preservación de roles)
- Vista `table_columns` para el navegador de tablas

Luego ejecuta las migraciones en `supabase/migrations/` (00006–00015) en orden.

### 5. Poblar datos de prueba
```bash
# Opción 1: Script automatizado (requiere .env.local configurado)
node scripts/reset-debug-db.cjs

# Opción 2: SQL Editor — ejecuta el contenido de supabase/seed_data.sql
```

### 6. Iniciar el servidor
```bash
npm run dev
# Abre http://localhost:3000 🎉
```

---

## 🧪 Usuarios de Prueba

Los usuarios deben **registrarse desde la aplicación** (no se insertan directamente en `auth.users`):

1. Ve a `http://localhost:3000` → **Iniciar Sesión** → **Registrarse**
2. Crea el administrador y el cliente con estas credenciales:

| Rol | Email | Contraseña |
|---|---|---|
| 🛡️ **Administrador** | `admin@technofix.com` | `TechnoFix2024!` |
| 👤 **Cliente** | `cliente@technofix.com` | `TechnoFix2024!` |

3. Ejecuta en el SQL Editor para confirmar emails y asignar rol admin:
```sql
UPDATE auth.users SET email_confirmed_at = now()
WHERE email IN ('admin@technofix.com', 'cliente@technofix.com');

UPDATE public.profiles SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@technofix.com');
```

---

## 📜 Scripts Disponibles

| Comando | Descripción |
|---|---|---|
| `npm run dev` | Servidor de desarrollo con Turbopack |
| `npm run build` | Compilación para producción |
| `npm run start` | Servidor de producción (requiere `build` previo) |
| `npm run lint` | ESLint (flat config) |
| `npm run analyze` | `ANALYZE=true next build` (análisis de bundles) |
| `postinstall` | Automático — avisa si falta `.env.local` |

## 🚢 Despliegue en Vercel

El proyecto usa **GitHub Actions + Vercel CLI** con el siguiente flujo:

- **Push a `main`** → GitHub Actions ejecuta **preview deploy** (URL tipo `web-technofix-xxxxx.vercel.app`)
- **Push a `production`** → GitHub Actions ejecuta **production deploy** (`technofixsolutions.mx`)

Configurado via:
- `.github/workflows/preview.yml` — build + deploy a preview
- `.github/workflows/production.yml` — build + deploy a producción
- `vercel.json` — git deployment deshabilitado (solo GitHub Actions despliega)

**Setup inicial (una sola vez):**
1. `npm install -g vercel` && `vercel login`
2. `vercel link` — genera `.vercel/project.json`
3. Crear token en [vercel.com/account/tokens](https://vercel.com/account/tokens)
4. En GitHub → Settings → Secrets and variables → Actions, agregar:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID` (del `.vercel/project.json`)
   - `VERCEL_PROJECT_ID` (del `.vercel/project.json`)

---

## 📂 Estructura del Proyecto (Resumen)

```
src/
├── app/
│   ├── [locale]/
│   │   ├── (public)/           # Páginas públicas
│   │   │   ├── checkout/       # Proceso de compra
│   │   │   ├── cupones/        # Catálogo de cupones
│   │   │   ├── login/          # Inicio de sesión / registro
│   │   │   ├── mis-citas/      # Historial de órdenes del usuario
│   │   │   │   └── [orderId]/ticket/  # Detalle de ticket
│   │   │   ├── paquetes/       # Paquetes promocionales
│   │   │   ├── productos/      # Productos externos
│   │   │   ├── promociones/    # Productos con descuento
│   │   │   ├── servicios/      # Catálogo de servicios
│   │   │   ├── terminos/       # Aviso de privacidad (LFPDPPP)
│   │   │   ├── recuperar-password/  # Solicitud de reset
│   │   │   └── reset-password/      # Nueva contraseña
│   │   ├── admin/              # Panel de administración (14 rutas, incluye analíticas)
│   │   └── perfil/             # Perfil de usuario
│   ├── api/                    # 37+ endpoints API (incluye /api/analytics/track)
│   └── auth/                   # Callback Google OAuth
├── components/                 # 33+ componentes UI reutilizables
│   └── admin/                  # 9 componentes administrativos
├── context/                    # AuthContext, ThemeContext, ToastContext
├── hooks/                      # useFavorites
├── i18n/                       # Configuración next-intl
├── lib/                        # Utilidades, clientes Supabase y helpers (api-error, toast-error, formatPrice, useAnalytics)
├── messages/                   # 27 namespaces × 2 idiomas = 54 archivos
├── proxy.ts                    # Middleware (i18n + auth guard)
└── store/                      # Zustand (carrito de compras)
```

Para una referencia **completa y detallada** de cada archivo, ruta, API, componente y configuración, consulta la **[Guía de Desarrollo](docs/DEVELOPER.md)**.

---

## 🤝 Contribuir

1. Haz un **fork** del repositorio
2. Crea tu rama: `git checkout -b feature/mi-mejora`
3. Realiza tus cambios y haz commit
4. Envía un **Pull Request** 🚀

---

## 📄 Licencia

MIT © TechnoFix Solutions

---

<div align="center">
  <sub>Hecho con 😎 por <strong>TechnoFix Solutions</strong></sub>
  <br/>
  <a href="docs/DEVELOPER.md">📖 Guía de Desarrollo</a>
</div>

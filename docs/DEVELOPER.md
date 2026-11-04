# 🛠️ Guía de Desarrollo — TechnoFix Solutions

<div align="center">
  <p><em>Referencia quirúrgica del sistema — desde la arquitectura hasta el último endpoint</em></p>
  <p>
    <strong>Next.js 16</strong> •
    <strong>TypeScript 5</strong> •
    <strong>Tailwind CSS v4</strong> •
    <strong>Supabase</strong> •
    <strong>Zustand</strong> •
    <strong>next-intl 4</strong>
  </p>
</div>

---

## 📑 Índice

1. [Visión General del Sistema](#-1-visión-general-del-sistema)
2. [Stack Tecnológico](#-2-stack-tecnológico)
3. [Estructura del Proyecto](#-3-estructura-del-proyecto)
4. [Esquema de Base de Datos](#-4-esquema-de-base-de-datos)
5. [Catálogo de Endpoints API](#-5-catálogo-de-endpoints-api)
6. [Seguridad y Control de Acceso](#-6-seguridad-y-control-de-acceso)
7. [Sistema de Diseño](#-7-sistema-de-diseño)
8. [Estado Global y Contextos](#-8-estado-global-y-contextos)
9. [Internacionalización](#-9-internacionalización)
10. [Despliegue y SEO](#-10-despliegue-y-seo)
11. [Generación de Tickets PDF](#-11-generación-de-tickets-pdf)
12. [Métodos de Pago](#-12-métodos-de-pago)
13. [Estandarización de Moneda](#-13-estandarización-de-moneda)
14. [Flujo de Recuperación de Contraseña](#-14-flujo-de-recuperación-de-contraseña)
15. [Términos y Privacidad](#-15-términos-y-privacidad)
16. [Panel de Administración](#-16-panel-de-administración)
17. [Sincronización de Precios Mercado Libre](#-17-sincronización-de-precios-mercado-libre)
18. [Configuración de Usuarios de Prueba](#-18-configuración-de-usuarios-de-prueba)
19. [Convenciones y Buenas Prácticas](#-19-convenciones-y-buenas-prácticas)
20. [Integración WhatsApp](#-20-integración-whatsapp)
21. [Flujo de Creación de Orden](#-21-flujo-de-creación-de-orden)

---

## 🧭 1. Visión General del Sistema

**TechnoFix Solutions** es una plataforma de comercio electrónico con estética cyberpunk para la venta de servicios técnicos, paquetes promocionales y productos afiliados de tiendas externas (Mercado Libre, Amazon). Está construida sobre **Next.js 16 (App Router)**, **TypeScript 5** con tipado estricto, **Tailwind CSS v4** para el sistema de diseño, y **Supabase** como backend unificado (PostgreSQL, Autenticación y Almacenamiento).

### Arquitectura en Capas

```
Cliente (Browser)
    ↕ next-intl + Zustand + AuthContext
Middleware (proxy.ts) — i18n + Auth Guard
    ↕
Next.js App Router (SSR/CSR híbrido)
    ↕
API Routes (37+ endpoints)
    ↕ verifyAdminAccess + rate-limit + CSRF
    ↕
Supabase
  ├── PostgreSQL (18 tablas + RLS + RPC)
  ├── Auth (Email/Password + Google OAuth)
  └── Storage (product-images, avatars)
```

### Principios de Diseño

- **Renderizado Híbrido**: Server Components para SEO/rendimiento, Client Components para interactividad
- **Seguridad por RLS**: Políticas de Row Level Security en cada tabla transaccional
- **Middleware Unificado**: Una sola pasada para i18n + validación de sesión + guardia de rutas
- **i18n como Ciudadano de Primera Clase**: 27 namespaces, rutas con prefijo "as-needed"
- **Fail-safe**: Rate limiting best-effort, error handling sin leak de información, timeout en server components

---

## 📦 2. Stack Tecnológico

### Dependencias de Producción

| Paquete | Versión | Propósito |
|---|---|---|
| `next` | 16.4.5 | Framework web (App Router, Turbopack, SSR, API Routes) |
| `react` / `react-dom` | 19.3.1 | UI render |
| `typescript` | 5.x | Tipado estático |
| `@supabase/supabase-js` | ^2.118.0 | Cliente JS de Supabase |
| `@supabase/ssr` | ^0.12.7 | Manejo de cookies SSR para Supabase Auth |
| `zustand` | ^5.0.16 | Estado global del carrito con persistencia |
| `next-intl` | ^4.14.9 | Internacionalización (routing + traducciones) |
| `lucide-react` | ^1.67.0 | Iconos vectoriales |
| `@react-pdf/renderer` | ^4.9.0 | Generación de PDF del lado del servidor |
| `html-to-image` | ^1.11.13 | Captura de componentes React como PNG |
| `qrcode` | ^1.5.4 | Generación de códigos QR para export de imágenes |
| `uuid` | ^14.0.3 | Generación de IDs únicos |

### Dependencias de Desarrollo

| Paquete | Propósito |
|---|---|
| `tailwindcss` ^4.3.4 + `@tailwindcss/postcss` | Motor de estilos |
| `eslint` ^9 + `eslint-config-next` | Linter (flat config) |
| `@next/bundle-analyzer` | Análisis de bundles (`npm run analyze`) |
| `cross-env` | Variables de entorno cross-platform |
| `postcss` ^8.5 | Procesador CSS |

---

## 📁 3. Estructura del Proyecto

```
src/
├── app/                                    # App Router de Next.js
│   ├── [locale]/                           # Rutas localizadas (es/en)
│   │   ├── (public)/                       # --- PÁGINAS PÚBLICAS ---
│   │   │   ├── page.tsx                    # Landing page principal (hero + categorías)
│   │   │   ├── checkout/page.tsx           # Proceso de compra (carrito + cita + pago)
│   │   │   ├── cupones/page.tsx            # Catálogo público de cupones
│   │   │   ├── login/page.tsx              # Inicio de sesión / registro
│   │   │   ├── mis-citas/
│   │   │   │   ├── page.tsx                # Historial de órdenes del usuario
│   │   │   │   └── [orderId]/ticket/
│   │   │   │       └── page.tsx            # Detalle de ticket con descarga PDF
│   │   │   ├── paquetes/
│   │   │   │   ├── page.tsx                # Listado de paquetes promocionales
│   │   │   │   └── [slug]/page.tsx         # Detalle de paquete
│   │   │   ├── productos/
│   │   │   │   ├── page.tsx                # Catálogo mixto (Productos TechnoFix + Separador + Productos Externos)
│   │   │   │   └── [slug]/page.tsx         # Detalle de producto TechnoFix (con carrito) o externo
│   │   │   ├── promociones/page.tsx        # Productos con descuento (ISR 60s)
│   │   │   ├── servicios/
│   │   │   │   ├── page.tsx                # Catálogo de servicios
│   │   │   │   └── [slug]/page.tsx         # Detalle de servicio con variantes
│   │   │   ├── terminos/page.tsx           # Aviso de privacidad (LFPDPPP)
│   │   │   ├── recuperar-password/page.tsx # Solicitud de restablecimiento
│   │   │   └── reset-password/page.tsx     # Formulario de nueva contraseña
│   │   │
│   │   ├── admin/                          # --- PANEL DE ADMINISTRACIÓN ---
│   │   │   ├── layout.tsx                  # Layout con sidebar + header
│   │   │   ├── page.tsx                    # Dashboard (6 métricas)
│   │   │   ├── auditoria/page.tsx          # Auditoría de Storage (archivos huérfanos)
│   │   │   ├── bd/page.tsx                 # Panel de BD (consola SQL, export, scripts)
│   │   │   ├── citas/page.tsx              # Gestión de slots de citas
│   │   │   ├── cobros/page.tsx             # Configuración de métodos de pago
│   │   │   ├── cupones/page.tsx            # CRUD de cupones + switch global e individual
│   │   │   ├── keys/page.tsx               # Llaves dinámicas (Ctrl+Alt+K)
│   │   │   ├── notificaciones/page.tsx     # CRUD de notificaciones
│   │   │   ├── ordenes/page.tsx            # Órdenes con PDF + edición + ocultación
│   │   │   ├── paquetes/page.tsx           # CRUD de paquetes promocionales
│   │   │   ├── productos/page.tsx          # CRUD de productos directos TechnoFix (pago local / Stripe)
│   │   │   ├── productos-externos/page.tsx # CRUD + bulk update + sync ML
│   │   │   ├── servicios/page.tsx          # CRUD de servicios
│   │   │   └── usuarios/page.tsx           # Gestión de usuarios + reset password
│   │   │
│   │   └── perfil/                         # --- PERFIL DE USUARIO ---
│   │       ├── page.tsx                    # Server component (valida sesión)
│   │       └── PerfilClient.tsx            # Formulario de perfil + avatar
│   │
│   ├── api/                                # --- 37+ ENDPOINTS API ---
│   │   ├── admin/                          # Endpoints protegidos (admin)
│   │   │   ├── appointments/route.ts       # CRUD slots de citas
│   │   │   ├── appointments/delete/route.ts# Eliminación de slots
│   │   │   ├── bundles/route.ts            # CRUD paquetes
│   │   │   ├── categories/route.ts         # CRUD categorías
│   │   │   ├── check-master-password/route.ts
│   │   │   ├── coupons/route.ts            # CRUD cupones
│   │   │   ├── coupons/usages/route.ts     # Usos de cupones
│   │   │   ├── dashboard/route.ts          # Métricas del dashboard
│   │   │   ├── database/route.ts           # Consola SQL (execute_sql)
│   │   │   ├── database/admin-scripts/route.ts
│   │   │   ├── database/export/route.ts    # Exportación DDL/DML
│   │   │   ├── database/readonly-queries/route.ts
│   │   │   ├── database/table-data/route.ts# Navegador de tablas
│   │   │   ├── database/tables/route.ts    # Metadatos de tablas
│   │   │   ├── external-products/route.ts  # CRUD productos externos
│   │   │   ├── keys/route.ts               # Gestión de llaves dinámicas
│   │   │   ├── notifications/route.ts      # CRUD notificaciones
│   │   │   ├── orders/route.ts             # Gestión de órdenes
│   │   │   ├── payment-settings/route.ts   # Configuración de pagos
│   │   │   ├── products/route.ts           # CRUD servicios
│   │   │   ├── storage-audit/route.ts      # Auditoría de archivos
│   │   │   ├── upload-image/route.ts       # Subida de imágenes
│   │   │   ├── users/route.ts              # Reset de contraseña
│   │   │   ├── validate-key/route.ts       # Validación de llaves
│   │   │   └── verify-master-password/route.ts
│   │   │
│   │   ├── appointments/                   # Endpoints públicos
│   │   │   ├── occupied/route.ts           # Slots ocupados por fecha
│   │   │   └── slots/route.ts              # Slots disponibles
│   │   ├── coupons/
│   │   │   ├── usages/route.ts             # Historial del usuario
│   │   │   └── validate/route.ts           # Validación de cupón
│   │   ├── favorites/route.ts              # Favoritos del usuario
│   │   ├── ml-callback/route.ts            # OAuth2 Mercado Libre
│   │   ├── notifications/route.ts          # Notificaciones del usuario
│   │   ├── orders/
│   │   │   ├── route.ts                    # Crear orden
│   │   │   ├── [id]/route.ts               # Detalle de orden
│   │   │   ├── [id]/pdf/route.tsx          # Generar PDF
│   │   │   └── [id]/reschedule/route.ts    # Reagendar cita
│   │   ├── payment-settings/route.ts       # Config. pública de pagos
│   │   └── profile/upload-avatar/route.ts  # Subir avatar
│   │
│   ├── analytics/
│   │   └── track/route.ts                 # Tracking público de eventos (POST)
│   ├── cron/
│   │   └── sync-prices/route.ts           # Sincronización automática ML
│   ├── auth/callback/route.ts              # Callback Google OAuth
│   ├── globals.css                         # Tokens CSS, utilidades neón
│   ├── robots.ts                           # Configuración de crawlers
│   └── sitemap.ts                          # Sitemap dinámico (servicios, paquetes, páginas estáticas)
│
├── components/                             # 32 componentes UI
│   ├── admin/                              # 9 componentes administrativos
│   │   ├── BundleExportCard.tsx            # Export PNG para paquetes
│   │   ├── DeleteConfirmModal.tsx          # Confirmación en 2 pasos (DELETE)
│   │   ├── ExternalProductExportCard.tsx   # Export PNG para productos externos
│   │   ├── FormField.tsx                   # Campo unificado (input/textarea/select/password)
│   │   ├── ImageUpload.tsx                 # Upload con optimización cliente (800px, WebP)
│   │   ├── Modal.tsx                       # Modal genérico (4 tamaños, backdrop blur)
│   │   ├── ProductExportCard.tsx           # Export PNG para servicios
│   │   ├── SlugField.tsx                   # Slug automático con detección de edición manual
│   │   └── StatusBadge.tsx                 # Badge activo/inactivo con i18n
│   │
│   ├── AddBundleToCartButton.tsx           # Botón "Añadir paquete al carrito"
│   ├── AddToCartSection.tsx                # Selector de variante + add-to-cart
│   ├── AppointmentPicker.tsx               # Calendario interactivo de citas
│   ├── AuthModal.tsx                       # Modal de inicio de sesión / registro
│   ├── BundleCard.tsx                      # Tarjeta de paquete (catálogo público)
│   ├── BundleDetailClient.tsx              # Detalle de paquete con add-to-cart
│   ├── BundleError.tsx                     # Estado de error para paquetes
│   ├── BundleNotFound.tsx                  # Estado 404 para paquetes
│   ├── CartOffcanvas.tsx                   # Panel lateral deslizante del carrito
│   ├── CouponCard.tsx                      # Tarjeta pública de cupón
│   ├── ErrorBoundary.tsx                   # Error boundary global (clase React)
│   ├── ExternalProductCard.tsx             # Tarjeta de producto externo + favoritos
│   ├── ExternalProductDetailClient.tsx     # Detalle de producto externo
│   ├── ExternalProductError.tsx            # Estado de error para externos
│   ├── ExternalProductNotFound.tsx         # Estado 404 para externos
│   ├── Footer.tsx                          # Footer minimalista (copyright + legal)
│   ├── MobileDebugPanel.tsx                # Panel de depuración para móvil
│   ├── Navbar.tsx                          # Barra de navegación principal
│   ├── NotificationBell.tsx                # Campana con polling de notificaciones
│   ├── PasswordInput.tsx                   # Input con toggle ojo (mostrar/ocultar)
│   ├── PasswordStrength.tsx                # Indicador visual de fortaleza
│   ├── PortraitGuard.tsx                   # Bloqueador de orientación móvil
│   ├── ProductCard.tsx                     # (Legacy — pre-renombre a servicios)
│   ├── ProductDetailClient.tsx             # (Legacy)
│   ├── ProductError.tsx                    # (Legacy)
│   ├── ProductNotFound.tsx                 # (Legacy)
│   ├── ServiceCard.tsx                     # Tarjeta de servicio (catálogo público)
│   ├── ServiceDetailClient.tsx             # Detalle de servicio con variantes
│   ├── ServiceError.tsx                    # Estado de error para servicios
│   ├── ServiceNotFound.tsx                 # Estado 404 para servicios
│   └── TicketPDF.tsx                       # Plantilla PDF (JetBrains Mono, vector logo)
│
├── context/                                # Proveedores React Context
│   ├── AuthContext.tsx                      # Sesión Supabase + perfil + roles
│   ├── ThemeContext.tsx                     # Tema claro/oscuro con persistencia
│   └── ToastContext.tsx                     # Notificaciones toast
│
├── hooks/
│   └── useFavorites.ts                     # Hook de favoritos (fetch + toggle con fetch plano)
│
├── i18n/
│   ├── routing.ts                          # Configuración next-intl (as-needed, es/en)
│   └── request.ts                          # Carga dinámica de 27 namespaces
│
├── lib/                                    # Utilidades compartidas
│   ├── supabase/
│   │   ├── client.ts                       # Browser client (createBrowserClient)
│   │   ├── server.ts                       # Server client (createServerClient + cookies)
│   │   └── service.ts                      # Service client (bypass RLS, solo API routes)
│   ├── api-auth.ts                         # verifyAdminAccess + CSRF + rate limit
│   ├── api-error.ts                        # Error handler seguro (oculta detalles internos, acepta errorKey)
│   ├── toast-error.ts                      # toastApiError() — traduce errores API vía i18n
│   ├── useAnalytics.ts                     # Tracking de eventos (trackEvent, initAnalytics)
│   ├── formatPrice.ts                      # formatPrice() y formatPriceValue()
│   ├── notifications.ts                    # generateTicketText, WhatsApp/Email links
│   └── rate-limit.ts                       # Rate limiter vía RPC Supabase
│
├── messages/                               # Traducciones (27 namespaces × 2 idiomas)
│   ├── es/                                 # 27 archivos JSON en español
│   └── en/                                 # 27 archivos JSON en inglés
│
├── proxy.ts                                # Middleware (i18n + auth guard + admin role)
└── store/
    └── cartStore.ts                        # Zustand + persist (carrito, cupones, descuentos)
```

### Directorios y Archivos Raíz del Proyecto

| Ruta | Categoría | Propósito |
|---|---|---|
| `src/` | Código Fuente | App Router (`app/`), componentes UI (`components/`), contextos (`context/`), hooks (`hooks/`), i18n (`i18n/`), librerías (`lib/`), middleware (`proxy.ts`) y store (`store/`) |
| `messages/{es,en}/` | Internacionalización | 27 namespaces modulares por idioma (54 archivos JSON) |
| `public/` | Assets Estáticos | Logos vectoriales, iconos y recursos públicos |
| `supabase/` | Base de Datos | `schema.sql`, `seed-functions.sql`, `seed_data.sql`, `clean_db.sql` y `migrations/` (`00006`–`00013`) |
| `scripts/reset-debug-db.cjs` | Utilidades DB | Script automatizado para vaciar y repoblar la BD de debug vía REST API |
| `docs/DEVELOPER.md` | Documentación | Guía técnica integral de arquitectura y desarrollo |
| `.agents/skills/` | Agentes IA | 23 skills modulares de dominio (incluyendo `router`, `verify` y `code-review`) |
| `.github/workflows/` | CI/CD | Pipelines `preview.yml` (rama `main`) y `production.yml` (rama `production`) |
| `AGENTS.md` | Reglas IA | Reglas operativas, arquitectura clave y convenciones del proyecto |
| `README.md` | Documentación | Presentación general del proyecto, stack e instalación rápida |
| `package.json` / `.npmrc` | Configuración Node | Dependencias, scripts y políticas estrictas de motor (`engine-strict=true`, Node >= 22) |
| `next.config.ts` | Configuración Next.js | Configuración standalone, Turbopack, `next-intl` y cabeceras de seguridad CSP |
| `tsconfig.json` | Configuración TS | Configuración de compilador TypeScript estricto y alias `@/*` |
| `eslint.config.mjs` | Linter | Configuración flat de ESLint 9 + Next.js |
| `postcss.config.mjs` | Estilos | Configuración PostCSS para Tailwind CSS v4 |
| `vercel.json` | Despliegue | Desactiva auto-deploy nativo de Git (`deploymentEnabled: false`) |
| `.env.example` | Entorno | Plantilla documentada de variables de entorno |

---

## 🗄️ 4. Esquema de Base de Datos

### Diagrama de Relaciones

```mermaid
erDiagram
    auth_users ||--o| profiles : "has"
    profiles ||--o{ orders : "places"
    profiles ||--o{ favorites : "saves"
    categories ||--o{ product_categories : "tagged in"
    products ||--o{ product_categories : "belongs to"
    categories ||--o{ bundle_categories : "tagged in"
    bundles ||--o{ bundle_categories : "belongs to"
    products ||--o{ bundle_items : "contained in"
    bundles ||--o{ bundle_items : "groups"
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "referenced in"
    coupons ||--o{ orders : "applies to"
    coupons ||--o{ coupon_usages : "tracks"
    profiles ||--o{ coupon_usages : "uses"
    orders ||--o{ coupon_usages : "references"
    users ||--o{ notification_reads : "reads"
    notifications ||--o{ notification_reads : "tracked in"
    external_products ||--o{ favorites : "favorited"
```

### Detalle de Tablas

#### `profiles`
Perfiles de usuario vinculados a `auth.users`.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | UUID PK | Reference a `auth.users(id)` |
| `full_name` | TEXT | Nombre visible ("Usuario"/"User" si vacío) |
| `avatar_url` | TEXT | URL del avatar en Storage |
| `phone` | TEXT | Teléfono (único no nulo vía índice parcial) |
| `role` | TEXT | `customer` o `admin` |
- **RLS**: Lectura/escritura solo del propio perfil
- **Trigger**: `handle_new_user()` crea perfil automáticamente al registrarse
- **Trigger**: `preserve_role_on_update()` impide auto-cambio de rol
- **RPC**: `check_user_exists(email, phone)` para validación de duplicados

#### `categories`
Categorías del catálogo.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `slug` | TEXT UNIQUE | URL amigable |
| `name_es` / `name_en` | TEXT | Nombre localizado |

#### `products`
Servicios técnicos (antes "productos", renombrado en commit `247de9e`).
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `name_es` / `name_en` | TEXT | Nombre bilingüe |
| `slug` | TEXT UNIQUE | |
| `price` | NUMERIC | Precio base |
| `original_price` | NUMERIC | Precio anterior (tachado) |
| `stock` | INTEGER | Inventario |
| `image_url` | TEXT | |
| `category_id` | INTEGER FK | Legacy — primera categoría |
| `active` | BOOLEAN | Soft-delete |
| `has_variations` | BOOLEAN | ¿Tiene variantes? |
| `variations` | JSONB | Array: `[{id, name_es, name_en, price_modifier}]` |
| `tag_shipping_es/en` | TEXT | Etiqueta de envío |
| `tag_warranty_es/en` | TEXT | Etiqueta de garantía |
| `tag_return_es/en` | TEXT | Etiqueta de devolución |

> **⚠️ PostgREST Disambiguation**: `products` tiene dos relaciones con `categories` (FK directo `category_id` y tabla puente `product_categories`). Para embeder categorías vía FK: `.select("*, categories!category_id(...)")`. Para la puente: `.select("*, product_categories(category_id, categories(...))")`.

#### `product_categories`
Tabla puente productos ↔ categorías.
| Columna | Tipo |
|---|---|
| `product_id` | INTEGER PK FK (CASCADE) |
| `category_id` | INTEGER PK FK (CASCADE) |

#### `coupons`
Cupones de descuento.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `code` | TEXT UNIQUE | Código en mayúsculas |
| `discount_type` | TEXT | `percentage` o `fixed` |
| `discount_value` | NUMERIC | Valor del descuento |
| `min_order_amount` | NUMERIC | Monto mínimo |
| `usage_limit` / `used_count` | INTEGER | Límite global |
| `max_uses_per_user` | INTEGER | DEFAULT 1 |
| `valid_until` | TIMESTAMPTZ | Fecha de expiración |
| `user_id` | UUID FK | Exclusividad por usuario |
| `active` | BOOLEAN | |

#### `coupon_usages`
Registro de uso individual de cupones.
| Columna | Tipo |
|---|---|
| `id` | UUID PK |
| `coupon_id` | INTEGER FK |
| `user_id` | UUID FK |
| `order_id` | INTEGER FK |
| `used_at` | TIMESTAMPTZ |

#### `bundles`
Paquetes promocionales compuestos.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `name_es` / `name_en` | TEXT | |
| `slug` | TEXT UNIQUE | |
| `price` / `original_price` | NUMERIC | |
| `image_url` | TEXT | |
| `active` | BOOLEAN | |
| `tag_label_1_es/en` | TEXT | Etiqueta 1 (fallback: "Mejor Precio"/"Best Price") |
| `tag_label_2_es/en` | TEXT | Etiqueta 2 (fallback: "Calidad Premium"/"Premium Quality") |
| `tag_label_3_es/en` | TEXT | Etiqueta 3 (fallback: "Combo Exclusivo"/"Exclusive Combo") |

#### `bundle_categories`
Tabla puente paquetes ↔ categorías.
| Columna | Tipo |
|---|---|
| `bundle_id` | INTEGER PK FK (CASCADE) |
| `category_id` | INTEGER PK FK (CASCADE) |

#### `bundle_items`
Productos contenidos en paquetes.
| Columna | Tipo |
|---|---|
| `id` | SERIAL PK |
| `bundle_id` | INTEGER FK |
| `product_id` | INTEGER FK |
| `quantity` | INTEGER |

#### `orders`
Pedidos realizados por usuarios.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `user_id` | UUID FK | |
| `status` | TEXT | pending, processing, shipped, delivered, cancelled |
| `total` | NUMERIC | |
| `coupon_id` | INTEGER FK | |
| `shipping_address` | JSONB | Datos completos de envío |
| `appointment_slot_id` | INTEGER | FK → appointment_slots |
| `appointment_date` / `appointment_time` | DATE / TEXT | |
| `rescheduled` | BOOLEAN | DEFAULT false — indica si ya fue reagendada (máx. 1 cambio) |
| `payment_method` | TEXT | transfer, cash |
| `hidden_by_admin` | BOOLEAN | DEFAULT false |

#### `order_items`
Detalle de artículos comprados.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `order_id` | INTEGER FK (CASCADE) | |
| `product_id` | INTEGER FK | |
| `quantity` | INTEGER | |
| `price_at_time` | NUMERIC | Precio histórico |
| `selected_variation` | JSONB | Snapshot de la variante al comprar |

#### `appointment_slots`
Slots de disponibilidad para citas.
| Columna | Tipo |
|---|---|
| `id` | SERIAL PK |
| `date` | DATE |
| `start_time` / `end_time` | TIME |
| `is_active` | BOOLEAN |
| `source` | TEXT (manual, automatic) |

#### `notifications`
Alertas del sistema.
| Columna | Tipo |
|---|---|
| `id` | SERIAL PK |
| `user_id` | UUID FK (NULL = global) |
| `type` | TEXT (general, order, promotion, info, alert) |
| `title_es` / `title_en` | TEXT |
| `body_es` / `body_en` | TEXT |
| `link` | TEXT |
| `active` | BOOLEAN |

#### `notification_reads`
Registro de notificaciones leídas.
| Columna | Tipo |
|---|---|
| `user_id` | UUID PK |
| `notification_id` | INTEGER PK |
| `read_at` | TIMESTAMPTZ |

#### `external_products`
Productos de tiendas externas (Amazon, Mercado Libre, etc.).
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `name_es` / `name_en` | TEXT | |
| `slug` | TEXT UNIQUE | |
| `price` / `original_price` | NUMERIC | |
| `image_url` | TEXT | |
| `external_url` | TEXT | Link de afiliado (meli.la) |
| `sync_url` | TEXT | URL real para scraping |
| `store_name` | TEXT | mercadolibre, amazon, other |
| `store_product_id` | TEXT | ID del producto en tienda externa |
| `last_synced_at` | TIMESTAMPTZ | Última sincronización exitosa |
| `sync_enabled` | BOOLEAN | DEFAULT true |
| `active` | BOOLEAN | Soft-delete |

#### `favorites`
Favoritos de productos externos.
| Columna | Tipo |
|---|---|
| `id` | SERIAL PK |
| `user_id` | UUID FK |
| `product_id` | INTEGER FK → `external_products(id)` CASCADE |
| `created_at` | TIMESTAMPTZ |
- **Unique**: `(user_id, product_id)`

#### `admin_keys`
Llaves dinámicas para desbloqueo del panel de BD.
| Columna | Tipo |
|---|---|
| `id` | SERIAL PK |
| `key_hash` | TEXT UNIQUE (SHA-256) |
| `key_value` | TEXT (texto plano, nullable pre-migración 00003) |
| `expires_at` | TIMESTAMPTZ |
| `is_active` | BOOLEAN |

#### `payment_settings`
Configuración global de métodos de pago (único registro, ID=1).
| Columna | Tipo |
|---|---|
| `id` | INTEGER PK |
| `accept_paypal` | BOOLEAN |
| `accept_mercadopago` | BOOLEAN |
| `accept_cash` | BOOLEAN |
| `min_percentage` | NUMERIC (default 50) |
| `bank_name` | TEXT |
| `account_holder` | TEXT |
| `interbank_key` | TEXT |

#### `rate_limits`
Contador de rate limiting persistente.
| Columna | Tipo |
|---|---|
| `key` | TEXT PK |
| `count` | INTEGER |
| `window_start` | TIMESTAMPTZ |

### Funciones RPC

| Función | Propósito | Definida en |
|---|---|---|
| `handle_new_user()` | Trigger: crea perfil al registrarse | `schema.sql` |
| `check_user_exists(p_email, p_phone)` | Valida duplicados (email/tel) | `schema.sql` |
| `preserve_role_on_update()` | Trigger: impide auto-cambio de rol | `schema.sql` |
| `increment_rate_limit(p_key, p_limit, p_window_ms)` | Rate limiting persistente | `migrations/00006_rate_limits.sql` |
| `execute_sql(sql_query)` | Ejecuta SQL (SECURITY DEFINER) — solo SELECT | `schema.sql` |
| `create_order(...)` | Creación atómica de orden con expansión de bundles | `migrations/00009_create_order_atomic.sql` |
| `use_coupon(...)` | Consumo atómico de cupón con lock `FOR UPDATE` | `schema.sql` |
| `insert_analytics_event(...)` | Inserta evento de analíticas | `migrations/00013_analytics.sql` |

### Vistas

| Vista | Propósito |
|---|---|
| `table_columns` | Metadatos de columnas para el navegador de tablas |

### Migraciones

| Migración | Descripción |
|---|---|
| `00006_rate_limits.sql` | Tabla `rate_limits` + RPC `increment_rate_limit` |
| `00007_rescheduled_flag.sql` | Columna `rescheduled` para límite de reagendamiento |
| `00008_coupon_unique_constraint.sql` | Constraint único en cupones |
| `00009_create_order_atomic.sql` | RPC `create_order` atómico con expansión de bundles |
| `00010_error_reports.sql` | Tabla `error_reports` para reporte de errores |
| `00011_stripe_checkout.sql` | Soporte de Stripe Checkout (columna `charged_amount`, etc.) |
| `00012_payment_tracking.sql` | Tracking de pagos adicionales |
| `00013_analytics.sql` | Tabla `analytics_events` + RPC `insert_analytics_event` + índices |

Las migraciones 00001–00005 están integradas directamente en `supabase/schema.sql`.

### Índices de Optimización

```sql
CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX idx_bundle_items_bundle_id ON public.bundle_items(bundle_id);
CREATE INDEX idx_bundle_items_product_id ON public.bundle_items(product_id);
CREATE UNIQUE INDEX unique_profile_phone_idx ON public.profiles(phone) WHERE phone IS NOT NULL AND phone <> '';
```

---

## 📡 5. Catálogo de Endpoints API

### Convenciones

- **Protección admin**: todos los endpoints bajo `/api/admin/` ejecutan `verifyAdminAccess(request)` que valida: sesión activa → rol admin → CSRF (métodos state-changing) → rate limiting (120 req/min)
- **Rate limiting público**: los endpoints públicos sensibles tienen rate limiting vía RPC (fail-closed en producción, best-effort en desarrollo)
- **Formato de error**: `{ "error": "Error interno del servidor" }` — los detalles reales se registran en `console.error`

### Endpoints Públicos

#### `GET /api/payment-settings`
Configuración pública de métodos de pago.
```json
{ "methods": ["transfer", "cash"], "prepayment_percent": 50 }
```

#### `GET /api/appointments/occupied?date=2026-06-15&exclude_order_id=42`
Slots ocupados para una fecha específica. `exclude_order_id` (opcional) excluye la orden actual para que su slot siga disponible durante reagendamiento.
```json
[2, 5, 8]  // IDs de appointment_slots reservados
```

#### `GET /api/appointments/slots?year=2026&month=6`
Obtiene slots de un mes completo. El cálculo del último día es dinámico (`new Date(year, month, 0).getDate()`).

#### `POST /api/coupons/validate`
Valida un cupón contra el carrito actual.
- **Body**: `{ "code": "CYBER20", "cartTotal": 150.00 }`
- **Validaciones**: existencia, activo, vigencia, límite global, monto mínimo, exclusividad por usuario, `max_uses_per_user`

#### `GET /api/coupons/usages`
Historial de uso de cupones del usuario autenticado.

#### `POST /api/orders`
Crea un pedido. Requiere sesión.
- Usa **service client** para bypass de RLS
- Inserta orden → expande bundles a productos individuales (vía `bundle_items`) → inserta `order_items` → incrementa `used_count` → registra `coupon_usages`
- **Expansión de bundles**: si `item.isBundle === true`, consulta `bundle_items` por los productos del bundle y los precios reales desde `products`, insertando cada producto individual en `order_items`
- Rollback manual (elimina la orden) si falla la inserción de items o el procesamiento del cupón

#### `GET /api/orders/[id]`
Detalle de una orden (propietario o admin).

#### `GET /api/orders/[id]/pdf`
Genera y descarga ticket PDF. Valida propiedad o admin.

#### `PUT /api/orders/[id]/reschedule`
Reagenda la cita de una orden. Verifica que no haya sido reagendada antes (`rescheduled !== true`). Retorna `previousDate`, `previousTime`, `newDate`, `newTime`. Marca `rescheduled = true` al completar.
- **Body**: `{ "date", "time", "slot_id", "phone", "address", "city", "state", "zip" }`

#### `GET /api/notifications`
Notificaciones pendientes del usuario (propias + globales no leídas).

#### `PATCH /api/notifications`
Marca una o todas las notificaciones como leídas.
- **Body**: `{ "id": 5 }` (omitiendo `id` marca todas)

#### `GET | POST | DELETE /api/favorites`
Favoritos del usuario autenticado.
- **GET**: lista de favoritos
- **POST**: `{ "product_id": 1 }`
- **DELETE**: `?product_id=1`

#### `POST /api/profile/upload-avatar`
Sube avatar del usuario (FormData → WebP → Storage).

#### `GET | POST /api/ml-callback`
Flujo OAuth2 de Mercado Libre (autorización y obtención de refresh token).

### Endpoints de Administración

#### `GET /api/admin/dashboard`
Métricas del dashboard.
```json
{ "products": 45, "coupons": 5, "orders": 120, "users": 350, "bundles": 8, "appointments": 14 }
```

#### `GET | POST | PUT | DELETE /api/admin/products`
CRUD de servicios.
- **GET**: incluye categorías vía `product_categories`
- **POST/PUT**: sincroniza `category_ids` en tabla puente + actualiza `category_id` legacy

#### `GET | POST | PUT | DELETE /api/admin/bundles`
CRUD de paquetes.
- Incluye items del paquete, categorías, tags personalizados

#### `GET | POST | PUT | DELETE /api/admin/categories`
CRUD de categorías.

#### `GET | POST | PUT | DELETE /api/admin/external-products`
CRUD de productos externos.
- **POST**: acepta `sync_url`, detecta `store_name` y `store_product_id` automáticamente vía regex

#### `PUT /api/admin/external-products/sync`
Sincroniza precio desde Mercado Libre (web scraping).
- **Body**: `{ "id": 1 }`
- Extrae precio JSON-LD + regex fallback

#### `GET | POST | PUT | DELETE /api/admin/coupons`
CRUD de cupones.

#### `GET | DELETE /api/admin/coupons/usages`
Gestión de usos de cupones.
- **GET**: `?coupon_id=X` — usos con datos de usuario
- **DELETE**: `{ usage_id }` o `{ user_id, coupon_id }`

#### `GET | POST | PUT | DELETE /api/admin/orders`
- **GET**: lista órdenes con datos enriquecidos (cliente, cupón, items con producto)
- **PUT**: actualiza estado, dirección, `appointment_slot_id`, y **`order_items`** (CRUD batch: inserta nuevos, actualiza existentes, elimina ausentes). Recalcula `total` automáticamente.

#### `GET | POST | PUT | DELETE /api/admin/appointments`
Gestión de slots de citas (creación masiva, activación, eliminación).

#### `GET | POST | PUT | DELETE /api/admin/notifications`
CRUD de notificaciones (globales o por usuario).

#### `GET | PUT /api/admin/payment-settings`
Configuración de métodos de pago.

#### `POST /api/admin/upload-image`
Sube imagen a Supabase Storage.
- **Validación**: MIME whitelist (jpeg, png, webp, gif, avif), máx 5 MB
- Genera UUID, crea bucket si no existe, retorna URL pública

#### `GET | DELETE /api/admin/storage-audit`
Auditoría de Storage.
- **GET**: escanea `product-images` y `avatars`, detecta huérfanos
- **DELETE**: `{ fileNames: [...], bucket: "product-images" }`

#### `POST /api/admin/database`
Ejecuta consulta SQL (solo SELECT, SHOW, DESCRIBE, EXPLAIN).
- Requiere función `execute_sql` instalada
- Bloquea esquemas sensibles (`auth.`, `pg_`, `storage.`)
- Bloquea multi-statement

#### `GET /api/admin/database/tables`
Metadatos de tablas (3 niveles de fallback: vista → RPC → hardcode).

#### `POST /api/admin/database/table-data`
Navegador de datos.
- **Body**: `{ table, search?, column?, limit?, offset? }`

#### `POST /api/admin/database/readonly-queries`
Queries predefinidas (counts, recentOrders, topProducts, etc.).

#### `POST /api/admin/database/export`
Exporta DDL o DML de tablas seleccionadas.
- **Seguridad**: sanitización de nombres vía regex `/^[a-zA-Z0-9_]+$/`

#### `GET | POST /api/admin/database/admin-scripts`
Scripts de administración (truncate, seed, reset IDs, etc.).

#### `GET | POST | DELETE /api/admin/keys`
Gestión de llaves dinámicas (generación UUID, hash SHA-256, expiración).

#### `POST /api/admin/validate-key`
Valida llave contra hash SHA-256 en BD.

#### `GET /api/admin/check-master-password`
Indica si `MASTER_ADMIN_PASSWORD` está configurada.

#### `POST /api/admin/verify-master-password`
Verifica contraseña maestra (timing-safe, rate limited 5/min/IP).

#### `PATCH /api/admin/users`
Actualiza contraseña de usuario.
- **Body**: `{ "id": "uuid", "password": "nueva-pass" }`
- Usa `supabase.auth.admin.updateUserById()`

#### `POST /api/cron/sync-prices`
Sincronización automática masiva vía cron-job.org.
- **Headers**: `Authorization: Bearer {CRON_SECRET}`
- Sincroniza todos los `external_products` con `sync_enabled = true` y `store_name = "mercadolibre"`

#### `GET /api/admin/analytics?range=7d|30d|90d`
Métricas del panel de analíticas (page views, visitantes únicos, top páginas, eventos recientes).
- Requiere `verifyAdminAccess`
- Rangos: `7d`, `30d`, `90d`

#### `POST /api/analytics/track`
Endpoint público para registrar eventos de analíticas (page views, clicks, etc.).
- No requiere autenticación
- **Body**: `{ "event_type": "page_view", "page_url": "...", "event_properties": {} }`
- Usa `createServiceClient` internamente para insertar en `analytics_events`

---

## 🔒 6. Seguridad y Control de Acceso

### 1. Middleware Unificado (`src/proxy.ts`)

El middleware se ejecuta en cada request (excepto `/api/`, `/_next/`, archivos estáticos):

1. **i18n**: aplica redirección de next-intl (`localePrefix: "as-needed"`)
2. **Auth Guard**: rutas `/perfil`, `/checkout`, `/admin` redirigen a `/login?redirect=...` si no hay sesión
3. **Admin Guard**: rutas `/admin/*` requieren `profile.role === "admin"` — si no, redirigen a `/`
4. **Refresh de sesión**: el `createServerClient` con manejo de cookies refresh automáticamente

### 2. Validación en API (`src/lib/api-auth.ts`)

La función `verifyAdminAccess(request)` se ejecuta en todos los endpoints `/api/admin/*`:

1. **Autenticación**: extrae `access_token` de la cookie `sb-{ref}-auth-token`, valida con `supabase.auth.getUser(jwt)` — **no usa `@supabase/ssr`** porque su `setAll` no-op impide refrescar tokens en API routes
2. **Autorización**: consulta `profiles.role` via service client (bypass RLS) — debe ser `"admin"`
3. **CSRF**: para métodos POST/PUT/DELETE/PATCH, valida cabeceras `Origin` o `Referer` contra whitelist que incluye `localhost`, `NEXT_PUBLIC_SITE_URL` y cualquier subdominio `*.vercel.app`
4. **Rate limiting**: 120 requests/minuto por admin, vía RPC `increment_rate_limit`
   - **Best-effort**: si el RPC falla (no migrado en producción), se permite la operación con advertencia
   - **Fail-closed real**: si el RPC falla y es rate limit genuino, bloquea con 429

### 3. Rate Limiting Persistente (`src/lib/rate-limit.ts`)

- Usa tabla `rate_limits` en Supabase (persistente entre serverless instances)
- Fail-closed en producción (bloquea si el RPC falla)
- Fail-open en desarrollo (permite el paso para no interrumpir)

### 4. Tres Clientes Supabase

| Cliente | Archivo | Uso | RLS |
|---|---|---|---|
| Browser | `client.ts` | Componentes cliente (`"use client"`) | Respeta |
| Server | `server.ts` | Server Components, Server Actions | Respeta |
| Service | `service.ts` | API Routes (operaciones administrativas) | **Bypass** |

### 5. Protección del Panel de Base de Datos

1. **Llaves Dinámicas Estrictas**: el acceso a `/admin/bd` **siempre** requiere una llave dinámica válida (UUID). Si no hay llaves generadas, el acceso se bloquea completamente por seguridad.
2. **Ocultación y Gestos**: `/admin/keys` solo es accesible vía `Ctrl + Alt + K` (escritorio) o **Pulsación larga de 5s con 2 dedos** sobre el título/logo del panel (móviles/tabletas).
3. **Contraseña Maestra y Base de Datos**:
   - La contraseña maestra ya no se gestiona mediante variables de entorno, sino a través de la tabla `master_keys` usando encriptación `pgcrypto`.
   - En **Debug**, el script de reseteo (`reset-debug-db.cjs`) inserta automáticamente la clave maestra de prueba: `TechnoFixDebug2026!`.
   - En **Producción**, la clave maestra debe insertarse inicialmente de forma segura ejecutando la función RPC `set_master_key('TuClaveFuerte')`.
4. **Revelado Seguro**: mostrar `key_value` requiere re-autenticación con master password.
5. **SQL Restringido**: solo SELECT, sin esquemas sensibles, sin multi-statement.
6. **Timing-Safe**: ahora utiliza hash seguro con `crypt()` y `gen_salt('bf')` (bcrypt) directamente en PostgreSQL en lugar de comparación en Node.js.

### 6. Otras Capas

- **Upload Validation**: MIME whitelist (jpeg, png, webp, gif, avif) + 5 MB max
- **Error Handling**: `apiError()` oculta detalles internos, registra en console.error
- **Service Client Mínimo**: solo para operaciones que requieren bypass legítimo de RLS

---

## 🎨 7. Sistema de Diseño (Tailwind CSS v4)

### Variables CSS

Definidas en `src/app/globals.css` con cambio reactivo según tema:

```css
:root {
  /* Colores de acento neón */
  --accent-mint: #00F5A0;      /* Oscuro */  #00A878 /* Claro */
  --accent-cyan: #06B6D4;      /* Oscuro */  #0E7490 /* Claro */
  --accent-magenta: #D946EF;    /* Oscuro */  #C026D3 /* Claro */
}
```

### Utilidades Personalizadas

| Utilidad | Efecto |
|---|---|
| `animate-pulse-glow` | Pulsación neón infinita |
| `filter-glow-mint` | Sombra neón verde para textos |
| `filter-glow-magenta` | Sombra neón magenta para textos |
| `shadow-neon-mint` | Sombra de contenedor neón verde |
| `shadow-neon-magenta` | Sombra de contenedor neón magenta |
| `animate-slide-in` | Animación de entrada desde derecha |

---

## 🛒 8. Estado Global y Contextos

### 1. Zustand Store (`cartStore.ts`)

Estado del carrito con persistencia en `localStorage`.

**Estructura:**
```typescript
interface CartItem {
  product_id: number;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  isBundle?: boolean;
  selectedVariation?: { id, name_es, name_en, price_modifier };
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponId: number | null;
  discount: number;
  discountType: 'percentage' | 'fixed' | null;
}
```

**Clave única**: cada ítem se identifica por `(product_id, isBundle, selectedVariation?.id)`, permitiendo que el mismo producto con diferentes variantes coexista.

**Precio por variante**: `price_modifier` es el **precio absoluto** (no modificador).

### 2. AuthContext (`AuthContext.tsx`)

**Optimización de arranque**: usa `getSession()` síncrono para evitar cold starts.
**Verificación de email**: `signInWithEmail` cierra sesión si email no confirmado.
**Prevención de deadlocks**: el listener `onAuthStateChange` actualiza estado local; la carga de `profiles` va en un `useEffect` independiente.
**Nombre fallback**: "Usuario"/"User" si `full_name` está vacío.

### 3. ToastContext (`ToastContext.tsx`)

Sistema de notificaciones toast con tipos: `success`, `error`, `warning`, `info`.

**Bilingual Toast Pattern:**
Las API routes devuelven un `errorKey` opcional junto al `error` en español:
```json
{ "error": "Error al guardar", "errorKey": "admin.errors.saveError" }
```
En el cliente se usa `toastApiError()` de `@/lib/toast-error`:
```typescript
import { toastApiError } from "@/lib/toast-error";
toastApiError(t, addToast, err, "admin.errors.saveError", "error");
// Muestra: "Error al guardar: [mensaje traducido]"
```
El helper prioriza `errorKey` con `t()`; si la key no existe en el locale activo, cae al `error` original. Compatible con clientes que no usan el patrón (ignoran el campo extra).

### 4. ThemeContext (`ThemeContext.tsx`)

Tema claro/oscuro con persistencia en cookie. Detecta preferencia del sistema.

### 5. Hook `useFavorites` (`useFavorites.ts`)

Gestiona favoritos de productos externos usando **fetch plano** (no useSWR).

```typescript
const { favorites, loading, toggleFavorite, isFavorite } = useFavorites();
```

- `favorites: number[]` — IDs de productos favoritos
- `toggleFavorite(id)` — POST o DELETE según estado actual
- **Comportamiento conservador**: espera respuesta del servidor antes de actualizar estado local

---

## 🌐 9. Internacionalización

### Configuración

- **Routing**: `src/i18n/routing.ts` — `localePrefix: "as-needed"`, default `es`, soporte `es`/`en`
- **Carga**: `src/i18n/request.ts` — importa 26 namespaces en paralelo vía `Promise.all` y los mergea
- **Componentes**: `useTranslations("namespace")` para texto, `useLocale()` para idioma activo
- **Link**: importar desde `@/i18n/routing`, no de `next/link`

### Namespaces (27 por idioma)

```
common, auth, hero, product, externalProduct, bundle, checkout, profile,
coupon, promo, productCatalog, externalProductsCatalog, cartOffcanvas,
appointments, notifications, admin, footer, passwordStrength,
appointmentPicker, statusBadge, deleteConfirm, imageUpload, recovery,
pages, portraitGuard, mobileDebug, errorReport
```

### Rich Text

Para texto enriquecido con componentes React dentro de las traducciones:
```tsx
t.rich("key", {
  tag: (children) => <span className="font-bold">{children}</span>
})
```
El archivo JSON debe usar sintaxis XML: `"key": "Haz clic <tag>aquí</tag>"`.

---

## 🚀 10. Despliegue y SEO

### Sitemap Dinámico (`sitemap.ts`)

Genera URLs para:
- **Estáticas**: `/`, `/servicios`, `/paquetes`, `/cupones`, `/promociones` (en ambos idiomas)
- **Dinámicas**: cada servicio activo (`/servicios/[slug]`) y cada paquete activo (`/paquetes/[slug]`) en ambos idiomas

Requiere `NEXT_PUBLIC_SITE_URL` configurada.

### Robots (`robots.ts`)
- Permite todos los crawlers
- Bloquea `/admin/` y `/api/`
- Apunta al sitemap

### Variables de Entorno para Producción

| Variable | Obligatoria | Descripción |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Clave anónima |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Clave administrativa |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Dominio de producción |
| `CRON_SECRET` | ❌ | Para sincronización automática |
| `ML_CLIENT_ID` | ❌ | OAuth2 Mercado Libre |
| `ML_CLIENT_SECRET` | ❌ | OAuth2 Mercado Libre |
| `ML_REFRESH_TOKEN` | ❌ | OAuth2 Mercado Libre |

### Manejo de Errores en Producción

- **Página de paquetes**: timeout y error handlers evitan carga infinita (spinner se oculta garantizadamente)
- **Error Boundary global**: `ErrorBoundary.tsx` envuelve toda la app, con UI de "Algo salió mal" y botón de recarga

---

## 📄 11. Generación de Tickets PDF

### Tecnología
`@react-pdf/renderer` v4 — renderizado server-side, sin dependencia de Chromium.

### Componente (`TicketPDF.tsx`)
- **Fuente**: JetBrains Mono desde Google Fonts CDN
- **Logo vectorizado** (SVG inline)
- **Condicional**: muestra "SERVICIO REMOTO" si `shipping_address.service_type === "remote"`, o la dirección física completa
- **Resiliencia numérica**: `Number(valor) || 0` antes de `.toFixed(2)`

### Endpoint (`GET /api/orders/[id]/pdf`)
- Valida propiedad de la orden o rol admin (`verifyAdminAccess`)
- Usa service client para leer datos del perfil
- Importación nombrada: `import { renderToBuffer } from "@react-pdf/renderer"`
- Retorna `Content-Type: application/pdf`

### Puntos de Descarga
1. **Cliente — ticket**: `/mis-citas/[orderId]/ticket`
2. **Cliente — historial**: `/mis-citas` (botón en citas activas)
3. **Admin — órdenes**: modal de detalle de orden

---

## 💳 12. Métodos de Pago

### Configuración (`payment_settings`)
Único registro (ID=1) con:
- `accept_paypal` / `accept_mercadopago` / `accept_cash` (BOOLEAN)
- `min_percentage` (prepago mínimo, default 50%)
- `bank_name`, `account_holder`, `interbank_key`

### Panel Admin (`/admin/cobros`)
Toggles para activar/desactivar métodos de pago. Actualiza vía `PUT /api/admin/payment-settings`.

### Pasarela en Checkout
- **PayPal**: botón amarillo → modal simulado
- **Mercado Pago**: botón azul → formulario de tarjeta simulado
- **Transferencia/Efectivo**: configuración bancaria desde admin

### Endpoint Público
`GET /api/payment-settings` — sin autenticación.

---

## 🇲🇽 13. Estandarización de Moneda

Toda la plataforma opera en **Pesos Mexicanos (MXN)**.

### Utilidad `formatPrice` (`src/lib/formatPrice.ts`)

```typescript
formatPrice(1250)      // → "$1,250.00 MXN"
formatPriceValue(1250) // → "$1,250.00"
```

Usa `toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })`.

### Reglas Visuales
- Todo valor monetario debe terminar con `" MXN"`
- Separador de miles con comas
- 2 decimales siempre

---

## 🔑 14. Flujo de Recuperación de Contraseña

### 1. Solicitud (`/recuperar-password`)
- Ingreso de email → `supabase.auth.resetPasswordForEmail()` con `redirectTo: /reset-password`
- Mensaje de confirmación

### 2. Restablecimiento (`/reset-password`)
- El token `PASSWORD_RECOVERY` es detectado automáticamente por `onAuthStateChange`
- Formulario con nueva contraseña + confirmación
- `PasswordStrength` mide: longitud ≥ 8, mayúsculas, números, caracteres especiales
- Ejecuta `supabase.auth.updateUser({ password })`

### Componentes Relacionados
- `PasswordStrength.tsx` — barra de progreso con nivel (Débil/Media/Fuerte/Muy fuerte)
- `PasswordInput.tsx` — toggle ojo 👁️ para mostrar/ocultar. Se integra automáticamente en `FormField` cuando `type="password"`

---

## 📜 15. Términos y Privacidad

La página `/terminos` contiene un **Aviso de Privacidad** bilingüe conforme a la **LFPDPPP** mexicana:
- Datos recabados y finalidades
- Derechos ARCO
- Medidas de seguridad (RLS + SSL)
- Política de cookies
- Sin mención de facturación

Los enlaces a términos y privacidad en footer/login usan `<Link>` de `@/i18n/routing`.

---

## 🖥️ 16. Panel de Administración

### Dashboard (`/admin`)
6 tarjetas de métricas vía `GET /api/admin/dashboard`: productos, paquetes, cupones, órdenes, usuarios, citas del mes.

### Servicios (`/admin/servicios`)
- CRUD completo con imagen, descripción bilingüe, precio, stock
- **Variaciones**: add/remove/edit con precio absoluto
- **Multi-categorías**: selector con checkboxes
- **Tags**: etiquetas de envío, garantía y devolución personalizables
- **Categorías**: creación inline desde el mismo modal
- **Exportación PNG**: formato 9:16 o 16:9 con QR

### Paquetes (`/admin/paquetes`)
- CRUD con selección de productos y cantidades
- 3 tags personalizables (tag_label_1/2/3)
- Multi-categorías
- Exportación PNG

### Productos Externos (`/admin/productos-externos`)
- CRUD con detección automática de tienda (regex para MLM/MLB y ASIN)
- `sync_url` separada de `external_url`
- **Bulk Update**: edición masiva de precios
- Sincronización individual de precios ML
- Exportación PNG con badge "Tienda externa"

### Órdenes (`/admin/ordenes`)
- Listado completo con búsqueda
- Modal de detalle con datos del cliente + dirección + items + cupón
- Edición inline de estado, fecha, dirección, teléfono
- PDF descargable
- Ocultación de órdenes (`hidden_by_admin`)
- Template de impresión oculto (solo visible al imprimir)

### Cupones (`/admin/cupones`)
- CRUD con tipo (porcentaje/fijo), montos, fechas
- Límite por usuario (`max_uses_per_user`)
- Asignación exclusiva a un usuario específico
- Modal de usos con detalles por usuario y opción de reset

### Citas (`/admin/citas`)
- Modos de asignación masiva: slot único, rango, todos los laborables del año, fines de semana
- Bloques de 2 horas (08:00–22:00)
- Vista por día con toggle individual

### Notificaciones (`/admin/notificaciones`)
- CRUD con tipo (info/promo/order/alert), link, ámbito (global o por usuario)

### Usuarios (`/admin/usuarios`)
- Listado con email, nombre, rol, fecha de último ingreso
- **Reset de contraseña**: genera aleatoria segura (12 chars, `crypto.getRandomValues`) o personalizada

### Panel de Base de Datos (`/admin/bd`)
- **Consola SQL**: ejecuta SELECT, SHOW, DESCRIBE, EXPLAIN con protección de esquemas sensibles
- **Navegador de tablas**: búsqueda por columna + paginación
- **Exportación**: scripts DDL o DML de tablas seleccionadas
- **Scripts admin**: truncate, seed, reset IDs, queries de solo lectura
- **Queries predefinidas**: counts, recentOrders, topProducts, etc.
- Protegido por **llaves dinámicas** + contraseña maestra opcional

### Auditoría de Storage (`/admin/auditoria`)
- Escanea buckets `product-images` y `avatars`
- Detecta archivos huérfanos (no vinculados a ningún producto/perfil)
- Eliminación segura por lote, agrupada por bucket

### Llaves Dinámicas (`/admin/keys`)
- Acceso vía `Ctrl + Alt + K`
- Genera llaves UUID con expiración configurable (5 min a 30 días)
- Almacena hash SHA-256 + texto plano (`key_value`)
- Protegido por contraseña maestra (`MASTER_ADMIN_PASSWORD`) como MFA
- Revelado bajo demanda con re-autenticación

---

## 🔄 17. Sincronización de Precios Mercado Libre

### Visión General
Mercado Libre bloqueó el acceso a su API de items para productos de terceros. Se usa **web scraping** de la página pública.

### Flujo
1. Admin ingresa `external_url` (afiliado, ej: `meli.la/...`) y opcionalmente `sync_url` (real, ej: `https://www.mercadolibre.com.mx/p/MLM...`)
2. El endpoint `PUT /api/admin/external-products/sync`:
   - Extrae `store_product_id` de `sync_url` o `external_url`
   - Raspa el HTML de la página pública
   - Extrae precio vía JSON-LD (`<script type="application/ld+json">`) con regex fallback
   - Actualiza `price`, `original_price`, `last_synced_at`
3. El botón "Comprar" siempre usa `external_url` (link de afiliado)

### Web Scraping
- **User-Agent**: Chrome real para evitar bloqueos
- **JSON-LD**: intenta primero `@type: "Product"`
- **Regex fallback**: sobre HTML plano
- **Fallback de URL**: construye desde `store_product_id` si no hay `sync_url`

### Sincronización Automática (cron-job.org)
1. Crear cuenta en cron-job.org
2. Configurar: `POST https://tu-sitio.vercel.app/api/cron/sync-prices`
3. Header: `Authorization: Bearer {CRON_SECRET}`
4. Frecuencia: cada 6 horas

### OAuth2 (para uso futuro)
Aunque la API de items no funciona, el flujo OAuth2 se mantiene:
1. Visitar `GET /api/ml-callback`
2. Copiar el `ML_REFRESH_TOKEN`
3. Configurar en Vercel: `ML_CLIENT_ID`, `ML_CLIENT_SECRET`, `ML_REFRESH_TOKEN`
4. El sistema renueva el access_token automáticamente
5. **PKCE**: implementa code verifier + code challenge

---

## 👥 18. Configuración de Usuarios de Prueba

Los usuarios **no se insertan en `auth.users`** — deben registrarse desde la app.

### Paso 1: Registrar desde la app
```bash
npm run dev
# Abrir http://localhost:3000 → Iniciar Sesión → Registrarse
```

### Paso 2: SQL Editor
```sql
UPDATE auth.users SET email_confirmed_at = now()
WHERE email IN ('admin@technofix.com', 'cliente@technofix.com');

UPDATE public.profiles SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@technofix.com');
```

### Credenciales
| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@technofix.com` | `TechnoFix2024!` |
| Cliente | `cliente@technofix.com` | `TechnoFix2024!` |

### Solución de Problemas

| Problema | Causa | Solución |
|---|---|---|
| `Database error querying schema` | Gotrue corrupto | Eliminar de `auth.users` y recrear desde la app |
| Error 500 en Authentication | Gotrue caído | Usar SQL Editor |
| Logo admin no aparece | Sin rol admin | Ejecutar UPDATE del Paso 2 |

---

## 📝 19. Convenciones y Buenas Prácticas

### 1. `"use client"` — Solo cuando sea necesario
Declara `"use client"` solo si necesitas hooks de React, Zustand, contextos o eventos del navegador.

### 2. Imports Absolutos
Usa siempre `@/` que mapea a `src/`:
```typescript
// Correcto
import { useAuth } from "@/context/AuthContext";
// Incorrecto
import { useAuth } from "../../context/AuthContext";
```

### 3. Formateo de Moneda
Usa siempre `formatPrice()` de `@/lib/formatPrice`:
```typescript
import { formatPrice, formatPriceValue } from "@/lib/formatPrice";
formatPrice(1250)      // → "$1,250.00 MXN"
formatPriceValue(1250) // → "$1,250.00"
```

### 4. Enlaces y Navegación i18n
```typescript
import { Link, useRouter, usePathname } from "@/i18n/routing";  // No de next/link ni next/navigation
<Link href="/terminos">Términos</Link>
router.push("/admin/servicios", { locale: "en" }); // Usar opción locale, nunca prefijo en string
```

### 5. RLS en Base de Datos
Cada tabla transaccional debe tener RLS habilitado con políticas para lectura pública y escritura admin.

### 6. Validaciones en API
Valida parámetros obligatorios y tipos de datos. Usa `verifyAdminAccess()` para admin.

### 7. Error Handling Seguro
```typescript
import { apiError } from "@/lib/api-error";
try { ... } catch (e) {
  return apiError(e, "Contexto descriptivo", 500);
}
```
- `apiError()` serializa correctamente errores planos de Supabase (objetos con `message`, `code`, `details`, `hint`) usando `JSON.stringify(error, Object.getOwnPropertyNames(error))`
- El cliente recibe solo `{ "error": "Error interno del servidor" }` — sin leak de información interna

### 8. Componentes de Exportación de Imágenes
- Usan `html-to-image` + `qrcode`
- Formatos: 9:16 (540×960) y 16:9 (960×540)
- Fondos: `/Fondo%20TechnoFix%20Portrait.png` y `/Fondo%20TechnoFix.png`
- QR con resplandor violeta `shadow-[0_0_25px_8px_rgba(139,92,246,0.45)]`

### 9. Git Commits
Commits descriptivos en español.

### 10. Footer
Solo copyright + términos + privacidad + contacto. Sin logo ni enlaces duplicados del navbar.

### 11. Toast de Errores Bilingües
Las API routes que devuelven errores deben incluir `errorKey` para que el cliente traduzca:
```typescript
// API route
return NextResponse.json({ error: "Error al guardar", errorKey: "admin.errors.saveError" }, { status: 400 });

// Cliente
import { toastApiError } from "@/lib/toast-error";
toastApiError(t, addToast, data, "admin.database.generatingError", "error");
```
- Las keys de error se definen en `messages/{es,en}/admin.json` bajo `errors.*`
- El helper `toastApiError()` resuelve: `errorKey` → `t(key)` → fallback a `error` crudo

### 12. GitHub Actions + Vercel CLI
- `.github/workflows/preview.yml` — push a `main` → preview deploy
- `.github/workflows/production.yml` — push a `production` → production deploy
- `vercel.json` tiene `deploymentEnabled: false` para que Vercel no auto-despliegue
- El build corre en GitHub Actions, no en Vercel
- Setup inicial: `vercel login`, `vercel link`, crear token, agregar secrets a GitHub

---

## 💬 20. Integración WhatsApp

### 1. Generación de Mensajes (`src/lib/notifications.ts`)

| Función | Uso | Contenido |
|---|---|---|
| `generateTicketText(order, items, shippingAddress, appointmentDate, appointmentTime, coupon)` | Checkout → notificación al técnico | Incluye línea `Comentarios:` si `shippingAddress.comments` está presente |
| `generateTicketTextFromOrder(order, items, shippingAddress)` | Ticket page (comprobante) | Incluye comentarios desde `shippingAddress.comments` u `observations` |
| `getWhatsAppLink(phone, text)` | Genera URL `wa.me` con texto codificado | Usa `encodeURIComponent` |

### 2. Emojis y Caracteres Compatibles
- Los mensajes usan texto plano UTF-8 sin emojis ni caracteres de caja (`─`) para máxima compatibilidad con todos los clientes WhatsApp
- Los acentos (`é`, `ó`) se conservan y funcionan correctamente

### 3. Mensajes de Reagendamiento
- Definidos inline en `TicketClient.tsx` y `MisCitasClient.tsx`
- Incluyen: ID de orden, cliente, teléfono, dirección, fechas anterior/nueva, productos y total

---

## 🛍️ 21. Flujo de Creación de Orden

### 1. Vista General

```
Carrito (Zustand persist) → Checkout → POST /api/orders → Éxito
```

### 2. Procesamiento en `POST /api/orders`

1. **Rate limiting**: 5 pedidos/minuto por IP
2. **Autenticación**: `getUser()` vía `@supabase/ssr` con cookies de sesión
3. **Validación**: carrito no vacío, total numérico
4. **Inserción de orden**: crea registro en `orders` con estado `pending`
5. **Expansión de bundles** (nuevo):
   - Si `item.isBundle === true`, consulta `bundle_items` para obtener los productos del bundle
   - Obtiene precios reales desde la tabla `products`
   - Inserta cada producto individual en `order_items` con su precio real
   - Si el bundle no existe o no tiene productos, la orden se elimina y se retorna error
6. **Inserción de items**: inserta productos individuales (o expandidos de bundles) en `order_items`
7. **Cupón**: si aplica, ejecuta RPC `use_coupon` de forma atómica con `FOR UPDATE` lock
8. **Rollback**: si falla la inserción de items o el cupón, elimina la orden para mantener consistencia

### 3. Diagrama de Datos

```json
// Body enviado desde checkout
{
  "items": [
    { "product_id": 17, "quantity": 1, "price": 1800, "isBundle": true },
    { "product_id": 7, "quantity": 1, "price": 450, "isBundle": false }
  ],
  "shipping_address": { ... },
  "coupon_id": null,
  "total": 2250,
  "appointment_slot_id": 5,
  "appointment_date": "2026-07-09",
  "appointment_time": "10:00",
  "payment_method": "transfer"
}

// Lo que se inserta en order_items (después de expandir bundles)
[
  { "order_id": 7, "product_id": 109, "quantity": 1, "price_at_time": 700 },
  { "order_id": 7, "product_id": 115, "quantity": 1, "price_at_time": 450 },
  { "order_id": 7, "product_id": 116, "quantity": 1, "price_at_time": 650 },
  { "order_id": 7, "product_id": 7, "quantity": 1, "price_at_time": 450 }
]
```

### 4. Consideraciones para Producción
- La expansión de bundles es completamente backward compatible: items sin `isBundle` se comportan exactamente como antes
- No requiere migración de base de datos
- La FK `order_items_product_id_fkey` ya referencia `products(id)` correctamente

---

<div align="center">
  <sub>Guía Oficial de Desarrollo • <strong>TechnoFix Solutions</strong> • v2.3</sub>
  <br/>
  <sub>Documentación generada a partir del análisis completo del código fuente.</sub>
</div>

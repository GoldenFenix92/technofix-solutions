# 🛠️ Guía de Desarrollo — TechnoFix Solutions

<div align="center">
  <p><em>Referencia quirúrgica del sistema — desde la arquitectura hasta el último endpoint</em></p>
  <p>
    <strong>Next.js 16.4</strong> •
    <strong>React 19.3</strong> •
    <strong>TypeScript 5.9</strong> •
    <strong>Tailwind CSS v4</strong> •
    <strong>Supabase</strong> •
    <strong>Stripe</strong> •
    <strong>Zustand 5</strong> •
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
7. [Sistema de Diseño (Tailwind CSS v4)](#-7-sistema-de-diseño-tailwind-css-v4)
8. [Estado Global y Contextos](#-8-estado-global-y-contextos)
9. [Internacionalización](#-9-internacionalización)
10. [Despliegue y SEO](#-10-despliegue-y-seo)
11. [Generación de Tickets PDF](#-11-generación-de-tickets-pdf)
12. [Métodos de Pago y Stripe Checkout](#-12-métodos-de-pago-y-stripe-checkout)
13. [Estandarización de Moneda](#-13-estandarización-de-moneda)
14. [Flujo de Recuperación de Contraseña](#-14-flujo-de-recuperación-de-contraseña)
15. [Términos y Privacidad](#-15-términos-y-privacidad)
16. [Panel de Administración](#-16-panel-de-administración)
17. [Sincronización de Precios Mercado Libre](#-17-sincronización-de-precios-mercado-libre)
18. [Configuración de Usuarios de Prueba](#-18-configuración-de-usuarios-de-prueba)
19. [Convenciones y Buenas Prácticas](#-19-convenciones-y-buenas-prácticas)
20. [Integración WhatsApp](#-20-integración-whatsapp)
21. [Flujo Atómico de Creación de Orden](#-21-flujo-atómico-de-creación-de-orden)
22. [Sistema de Analíticas Web](#-22-sistema-de-analíticas-web)
23. [Sistema de Reporte de Errores](#-23-sistema-de-reporte-de-errores)
24. [Guía Visual e Inventario de Capturas](#-24-guía-visual-e-inventario-de-capturas)

---

## 🧭 1. Visión General del Sistema

**TechnoFix Solutions** es una plataforma de comercio electrónico con estética cyberpunk para la venta de servicios técnicos, paquetes promocionales, productos físicos propios (con galería reel multi-imagen) y productos afiliados de tiendas externas (Mercado Libre, Amazon). Está construida sobre **Next.js 16 (App Router)**, **TypeScript 5.9** con tipado estricto, **Tailwind CSS v4** para el sistema de diseño, **Stripe** como pasarela de pagos con soporte para cobros totales o anticipos del 50%, y **Supabase** como backend unificado (PostgreSQL, Autenticación y Almacenamiento).

### Arquitectura en Capas

```
Cliente (Browser)
    ↕ next-intl + Zustand + AuthContext + AnalyticsInitializer
Middleware (proxy.ts) — i18n + Auth Guard + Admin RBAC
    ↕
Next.js App Router (SSR/CSR híbrido)
    ↕
API Routes (44 endpoints)
    ↕ verifyAdminAccess + rate-limit + CSRF + Stripe Webhooks
    ↕
Supabase
  ├── PostgreSQL (23 tablas + RLS + 10 funciones RPC)
  ├── Auth (Email/Password + Google OAuth)
  └── Storage (product-images, avatars)
```

### Principios de Diseño

- **Renderizado Híbrido**: Server Components para SEO/rendimiento, Client Components para interactividad
- **Seguridad por RLS**: Políticas de Row Level Security en cada tabla transaccional
- **Middleware Unificado**: Una sola pasada para i18n + validación de sesión + guardia de rutas
- **i18n como Ciudadano de Primera Clase**: 27 namespaces, rutas con prefijo `"as-needed"`
- **Transacciones Atómicas**: Creación de órdenes, expansión de paquetes y consumo de cupones vía RPC PostgreSQL (`create_order`, `use_coupon`)
- **Fail-safe**: Rate limiting persistente, error handling sin leak de información (`apiError()`), timeout en server components

---

## 📦 2. Stack Tecnológico

### Dependencias de Producción

| Paquete | Versión | Propósito |
|---|---|---|
| `next` | 16.4.5 | Framework web (App Router, Turbopack, SSR, API Routes) |
| `react` / `react-dom` | 19.3.1 | Renderizado UI |
| `typescript` | ^5.9.3 | Tipado estático |
| `@supabase/supabase-js` | ^2.118.0 | Cliente JS de Supabase |
| `@supabase/ssr` | ^0.12.7 | Manejo de cookies SSR para Supabase Auth |
| `stripe` | 22.6.2 | SDK servidor de Stripe (Checkout Sessions, Webhooks) |
| `@stripe/stripe-js` | 10.2.1 | Cliente Stripe en navegador |
| `zustand` | ^5.0.16 | Estado global del carrito con persistencia en `localStorage` |
| `next-intl` | ^4.14.9 | Internacionalización (routing + traducciones en 27 namespaces) |
| `recharts` | ^3.10.1 | Visualización de datos y gráficas en `/admin/analiticas` |
| `googleapis` | ^189.0.0 | Integración opcional con Google Analytics 4 Data API |
| `lucide-react` | ^1.67.0 | Iconos vectoriales |
| `@react-pdf/renderer` | ^4.9.0 | Generación de tickets PDF del lado del servidor |
| `html-to-image` | ^1.11.13 | Captura de tarjetas promocionales React como PNG (9:16 y 16:9) |
| `qrcode` | ^1.5.4 | Generación de códigos QR para exportación de imágenes |
| `uuid` | ^14.0.3 | Generación de IDs únicos |

### Dependencias de Desarrollo

| Paquete | Propósito |
|---|---|
| `tailwindcss` ^4.3.4 + `@tailwindcss/postcss` | Motor de estilos CSS |
| `eslint` ^9.39.5 + `eslint-config-next` 16.4.5 | Linter (flat config `eslint.config.mjs`) |
| `@next/bundle-analyzer` ^16.4.5 | Análisis de bundles (`npm run analyze`) |
| `cross-env` ^10.1.0 | Variables de entorno cross-platform |
| `postcss` ^8.5.32 | Procesador CSS |

---

## 📁 3. Estructura del Proyecto

```
src/
├── app/                                    # App Router de Next.js
│   ├── [locale]/                           # Rutas localizadas (es/en)
│   │   ├── layout.tsx                      # Root layout localizado + proveedores + AnalyticsInitializer
│   │   ├── (public)/                       # --- PÁGINAS PÚBLICAS ---
│   │   │   ├── layout.tsx                  # Layout público (Navbar + Footer + CartOffcanvas)
│   │   │   ├── page.tsx                    # Landing page principal (hero + categorías)
│   │   │   ├── checkout/page.tsx           # Proceso de compra (carrito + cita + pago local/Stripe)
│   │   │   ├── cupones/
│   │   │   │   ├── page.tsx                # Server component (verifica coupons_enabled)
│   │   │   │   └── CuponesClient.tsx       # Catálogo interactivo de cupones
│   │   │   ├── login/page.tsx              # Inicio de sesión / registro
│   │   │   ├── mis-citas/
│   │   │   │   ├── page.tsx                # Server wrapper de historial de órdenes
│   │   │   │   ├── MisCitasClient.tsx      # Historial de órdenes + reagendamiento + descarga PDF
│   │   │   │   └── [orderId]/ticket/
│   │   │   │       ├── page.tsx            # Server wrapper del ticket
│   │   │   │       └── TicketClient.tsx    # Comprobante detallado + reagendamiento + WhatsApp + PDF
│   │   │   ├── paquetes/
│   │   │   │   ├── page.tsx                # Listado de paquetes promocionales
│   │   │   │   ├── PaquetesClient.tsx      # Filtros y búsqueda de paquetes
│   │   │   │   └── [slug]/page.tsx         # Detalle de paquete
│   │   │   ├── productos/
│   │   │   │   ├── page.tsx                # Catálogo híbrido (Productos TechnoFix + Separador + Externos)
│   │   │   │   ├── ProductsCatalogClient.tsx         # Grid de productos propios con reel
│   │   │   │   ├── ExternalProductsCatalogClient.tsx # Grid de productos afiliados externos
│   │   │   │   └── [slug]/page.tsx         # Detalle de producto TechnoFix (galería reel + carrito) o externo
│   │   │   ├── promociones/
│   │   │   │   ├── page.tsx                # Productos y servicios con descuento (ISR 60s)
│   │   │   │   └── PromocionesClient.tsx   # Vista filtrable de promociones
│   │   │   ├── servicios/
│   │   │   │   ├── page.tsx                # Catálogo de servicios técnicos
│   │   │   │   ├── ServicesCatalogClient.tsx # Filtros y búsqueda de servicios
│   │   │   │   └── [slug]/page.tsx         # Detalle de servicio con variantes
│   │   │   ├── terminos/page.tsx           # Aviso de privacidad (LFPDPPP)
│   │   │   ├── recuperar-password/page.tsx # Solicitud de restablecimiento
│   │   │   └── reset-password/page.tsx     # Formulario de nueva contraseña
│   │   │
│   │   ├── admin/                          # --- PANEL DE ADMINISTRACIÓN (15 MÓDULOS) ---
│   │   │   ├── layout.tsx                  # Layout con sidebar + header + atajo Ctrl+Alt+K / long-press
│   │   │   ├── page.tsx                    # Dashboard (6 métricas principales)
│   │   │   ├── analiticas/page.tsx         # Analíticas web con KPIs, Recharts y auto-refresh
│   │   │   ├── auditoria/page.tsx          # Auditoría de Storage (archivos huérfanos)
│   │   │   ├── bd/page.tsx                 # Panel de BD (consola SQL, export DDL/DML, scripts)
│   │   │   ├── citas/page.tsx              # Gestión y asignación masiva de slots de citas
│   │   │   ├── cobros/page.tsx             # Configuración de pagos (SPEI, efectivo, Stripe, % anticipo)
│   │   │   ├── cupones/page.tsx            # CRUD de cupones + switch global coupons_enabled e individual
│   │   │   ├── keys/page.tsx               # Llaves dinámicas (Ctrl+Alt+K) + MFA master_keys
│   │   │   ├── notificaciones/page.tsx     # CRUD de notificaciones (individuales y broadcast)
│   │   │   ├── ordenes/page.tsx            # Gestión de órdenes con OrderItemsDisplay + PDF + edición
│   │   │   ├── paquetes/page.tsx           # CRUD de paquetes promocionales + export PNG
│   │   │   ├── productos/page.tsx          # CRUD de productos propios TechnoFix + MultiImageUpload + export PNG
│   │   │   ├── productos-externos/page.tsx # CRUD de productos afiliados + bulk update + export PNG
│   │   │   ├── reportes/page.tsx           # Bandeja de reportes de errores de usuarios
│   │   │   ├── servicios/page.tsx          # CRUD de servicios técnicos con variantes + export PNG
│   │   │   └── usuarios/page.tsx           # Gestión de usuarios + reset de contraseña
│   │   │
│   │   ├── perfil/                         # --- PERFIL DE USUARIO ---
│   │   │   ├── page.tsx                    # Server component (valida sesión)
│   │   │   └── PerfilClient.tsx            # Formulario de perfil + recorte circular de avatar WebP
│   │   │
│   │   ├── stripe/                         # --- RETORNO DE STRIPE CHECKOUT ---
│   │   │   ├── success/page.tsx            # Confirmación de pago Stripe + resumen + envío WhatsApp
│   │   │   └── cancel/page.tsx             # Página de pago cancelado con retorno al checkout
│   │   │
│   │   └── auth/callback/route.ts          # Callback OAuth localizado
│   │
│   ├── api/                                # --- 44 ENDPOINTS API ---
│   │   ├── admin/                          # Endpoints protegidos con verifyAdminAccess()
│   │   │   ├── analytics/route.ts          # Métricas y agregaciones de analíticas (7d, 30d, 90d)
│   │   │   ├── appointments/route.ts       # CRUD slots de citas
│   │   │   ├── appointments/delete/route.ts# Eliminación masiva/selectiva de slots
│   │   │   ├── bundles/route.ts            # CRUD paquetes promocionales
│   │   │   ├── categories/route.ts         # CRUD categorías
│   │   │   ├── check-master-password/route.ts # Verifica existencia de clave maestra en master_keys
│   │   │   ├── coupons/route.ts            # CRUD cupones
│   │   │   ├── coupons/usages/route.ts     # Consulta y reseteo de usos de cupones
│   │   │   ├── dashboard/route.ts          # Métricas del dashboard administrativo
│   │   │   ├── database/route.ts           # Consola SQL de solo lectura (execute_sql)
│   │   │   ├── database/admin-scripts/route.ts # Scripts administrativos predefinidos
│   │   │   ├── database/export/route.ts    # Exportación DDL/DML sanitizada
│   │   │   ├── database/readonly-queries/route.ts # Consultas rápidas de diagnóstico
│   │   │   ├── database/table-data/route.ts# Navegador paginado de tablas
│   │   │   ├── database/tables/route.ts    # Metadatos de tablas (vista table_columns)
│   │   │   ├── error-reports/route.ts      # Listado y cambio de estado de reportes de error
│   │   │   ├── external-products/route.ts  # CRUD productos externos
│   │   │   ├── keys/route.ts               # Generación y revocación de llaves dinámicas
│   │   │   ├── notifications/route.ts      # CRUD notificaciones
│   │   │   ├── orders/route.ts             # Gestión avanzada de órdenes y recálculo de items
│   │   │   ├── payment-settings/route.ts   # Lectura/escritura de configuración de cobros y cupones
│   │   │   ├── products/route.ts           # CRUD de servicios (?type=service) y productos (?type=product)
│   │   │   ├── storage-audit/route.ts      # Escaneo y borrado de archivos huérfanos en Storage
│   │   │   ├── upload-image/route.ts       # Subida de imágenes a Storage (MIME + 5MB max)
│   │   │   ├── users/route.ts              # listado de usuarios y reset de contraseña
│   │   │   ├── validate-key/route.ts       # Validación de llave dinámica SHA-256
│   │   │   └── verify-master-password/route.ts # Validación de clave maestra vía RPC verify_master_key
│   │   │
│   │   ├── analytics/track/route.ts        # Tracking público de eventos de navegación y conversión
│   │   ├── appointments/
│   │   │   ├── occupied/route.ts           # Slots ocupados por fecha (soporta exclude_order_id)
│   │   │   └── slots/route.ts              # Slots disponibles por año/mes
│   │   ├── coupons/
│   │   │   ├── usages/route.ts             # Historial de cupones del usuario autenticado
│   │   │   └── validate/route.ts           # Validación de cupón en checkout
│   │   ├── create-checkout-session/route.ts# Creación de sesión Stripe Checkout + pending_checkout
│   │   ├── error-reports/route.ts          # Envío público/autenticado de reportes de error
│   │   ├── favorites/route.ts              # CRUD de favoritos de productos externos
│   │   ├── ml-callback/route.ts            # Callback OAuth2 Mercado Libre
│   │   ├── notifications/route.ts          # Lectura y marcado de notificaciones del usuario
│   │   ├── orders/
│   │   │   ├── route.ts                    # Creación atómica de orden (POST) y consulta/edición
│   │   │   ├── [id]/pdf/route.tsx          # Generación server-side de ticket PDF
│   │   │   └── [id]/reschedule/route.ts    # Reagendamiento de cita (máx. 1 vez por orden)
│   │   ├── payment-settings/route.ts       # Configuración pública de métodos de pago y cupones
│   │   ├── profile/upload-avatar/route.ts  # Subida de avatar circular en WebP
│   │   ├── stripe-session/route.ts         # Consulta de estado de sesión Stripe + fallback de orden
│   │   └── stripe-webhook/route.ts         # Webhook oficial Stripe (checkout.session.completed)
│   │
│   ├── auth/callback/route.ts              # Callback global Google OAuth
│   ├── globals.css                         # Tokens CSS Tailwind v4 y utilidades neón
│   ├── robots.ts                           # Reglas para crawlers SEO
│   └── sitemap.ts                          # Sitemap dinámico multi-idioma
│
├── components/                             # 35 componentes UI
│   ├── admin/                              # 10 componentes administrativos
│   │   ├── BundleExportCard.tsx            # Export PNG (9:16 y 16:9) para paquetes
│   │   ├── DeleteConfirmModal.tsx          # Confirmación en 2 pasos para borrado
│   │   ├── ExternalProductExportCard.tsx   # Export PNG para productos externos
│   │   ├── FormField.tsx                   # Campo unificado de formulario
│   │   ├── ImageUpload.tsx                 # Subida de imagen única optimizada a WebP (800px)
│   │   ├── Modal.tsx                       # Modal reutilizable con backdrop blur
│   │   ├── MultiImageUpload.tsx            # Galería de hasta 5 imágenes con reordenamiento (reel)
│   │   ├── ProductExportCard.tsx           # Export PNG para servicios y productos propios (usa 1ra foto)
│   │   ├── SlugField.tsx                   # Generador automático de slug con bloqueo manual
│   │   └── StatusBadge.tsx                 # Badge activo/inactivo localizado
│   │
│   ├── AddBundleToCartButton.tsx           # Botón para agregar paquete al carrito
│   ├── AddToCartSection.tsx                # Selector de variantes o cantidad + agregar al carrito
│   ├── AnalyticsInitializer.tsx            # Rastreador automático de page_view en cambios de ruta
│   ├── AppointmentPicker.tsx               # Selector interactivo de fecha y horario de cita
│   ├── AuthModal.tsx                       # Modal de inicio de sesión / registro
│   ├── BundleCard.tsx                      # Tarjeta pública de paquete promocional
│   ├── BundleDetailClient.tsx              # Vista interactiva de detalle de paquete
│   ├── BundleError.tsx                     # Estado de error en paquetes
│   ├── BundleNotFound.tsx                  # Estado 404 en paquetes
│   ├── CartOffcanvas.tsx                   # Drawer lateral del carrito de compras
│   ├── CouponCard.tsx                      # Tarjeta interactiva de cupón con copiado rápido
│   ├── ErrorBoundary.tsx                   # Capturador global de errores de renderizado
│   ├── ErrorReportModal.tsx                # Modal en footer para enviar reportes de problemas
│   ├── ExternalProductCard.tsx             # Tarjeta de producto afiliado externo + favoritos
│   ├── ExternalProductDetailClient.tsx     # Detalle de producto externo
│   ├── ExternalProductError.tsx            # Estado de error en productos externos
│   ├── ExternalProductNotFound.tsx         # Estado 404 en productos externos
│   ├── Footer.tsx                          # Footer minimalista (copyright, términos, reporte de error)
│   ├── Navbar.tsx                          # Barra de navegación con selector de tema, idioma y carrito
│   ├── NotificationBell.tsx                # Campana de notificaciones con polling cada 30s
│   ├── OrderItemsDisplay.tsx               # Renderizador agrupado de items y paquetes en órdenes/tickets
│   ├── PasswordInput.tsx                   # Input de contraseña con botón mostrar/ocultar
│   ├── PasswordStrength.tsx                # Medidor visual de fortaleza de contraseña
│   ├── PortraitGuard.tsx                   # Aviso de orientación vertical en dispositivos móviles
│   ├── ProductCard.tsx                     # Tarjeta de producto propio TechnoFix con carrusel/reel de fotos
│   ├── ServiceCard.tsx                     # Tarjeta de servicio técnico con carrusel/reel de fotos
│   ├── ServiceDetailClient.tsx             # Vista de detalle de servicio/producto propio con galería reel
│   ├── ServiceError.tsx                    # Estado de error en servicios
│   ├── ServiceNotFound.tsx                 # Estado 404 en servicios
│   └── TicketPDF.tsx                       # Documento PDF vectorial (@react-pdf/renderer)
│
├── context/                                # Proveedores React Context
│   ├── AuthContext.tsx                      # Estado de sesión Supabase, perfil y rol
│   ├── ThemeContext.tsx                     # Tema oscuro/claro con persistencia
│   └── ToastContext.tsx                     # Sistema de notificaciones toast bilingües
│
├── hooks/
│   └── useFavorites.ts                     # Gestión de favoritos con fetch plano
│
├── i18n/
│   ├── routing.ts                          # Configuración next-intl (es sin prefijo, en con /en)
│   └── request.ts                          # Cargador dinámico de los 27 namespaces por idioma
│
├── lib/                                    # Utilidades y clientes de infraestructura
│   ├── supabase/
│   │   ├── client.ts                       # Cliente navegador (createBrowserClient)
│   │   ├── server.ts                       # Cliente servidor SSR con soporte de cookies chunked
│   │   └── service.ts                      # Cliente administrativo (service_role, bypass RLS)
│   ├── stripe/
│   │   ├── client.ts                       # Inicializador loadStripe() en cliente
│   │   └── server.ts                       # Instancia singleton de Stripe en servidor
│   ├── api-auth.ts                         # verifyAdminAccess() (JWT chunked + RBAC + CSRF + rate limit)
│   ├── api-error.ts                        # Sanitizador de errores de API con soporte para errorKey
│   ├── formatPrice.ts                      # Formateador oficial MXN ($1,250.00 MXN)
│   ├── notifications.ts                    # Generador de texto para tickets y enlaces WhatsApp
│   ├── order-items.ts                      # Agrupador lógico de paquetes expandidos (groupOrderItems)
│   ├── rate-limit.ts                       # Cliente del RPC increment_rate_limit
│   ├── toast-error.ts                      # Helper de traducción de errores API en el cliente
│   └── useAnalytics.ts                     # Funciones initAnalytics() y trackEvent()
│
├── messages/                               # Traducciones (27 namespaces × 2 idiomas = 54 archivos JSON)
│   ├── es/                                 # Español (idioma por defecto)
│   └── en/                                 # Inglés (/en)
│
├── proxy.ts                                # Middleware de Next.js 16 (exporta proxy)
└── store/
    └── cartStore.ts                        # Store Zustand persistente (items, variantes, cupones)
```

### Directorios y Archivos Raíz del Proyecto

| Ruta | Categoría | Propósito |
|---|---|---|
| `src/` | Código Fuente | App Router (`app/`), componentes UI (`components/`), contextos (`context/`), hooks (`hooks/`), i18n (`i18n/`), librerías (`lib/`), middleware (`proxy.ts`) y store (`store/`) |
| `messages/{es,en}/` | Internacionalización | 27 namespaces modulares por idioma (54 archivos JSON) |
| `public/` | Assets Estáticos | Logos vectoriales, fondos para exportación QR y recursos públicos |
| `supabase/` | Base de Datos | `schema.sql`, `seed-functions.sql`, `seed_data.sql`, `clean_db.sql` y `migrations/` (`00006`–`00015`) |
| `scripts/reset-debug-db.cjs` | Utilidades DB | Script automatizado para vaciar y repoblar la BD de debug vía REST API (incluye imágenes reel por producto) |
| `docs/DEVELOPER.md` | Documentación | Guía técnica integral de arquitectura y desarrollo |
| `.agents/skills/` | Agentes IA | 23 skills modulares de dominio (`router`, `verify`, `code-review`, `stripe`, `analytics`, etc.) |
| `.github/workflows/` | CI/CD | Pipelines `preview.yml` (rama `main`) y `production.yml` (rama `production`) |
| `AGENTS.md` | Reglas IA | Reglas operativas, arquitectura clave y convenciones del proyecto |
| `README.md` | Documentación | Presentación general del proyecto, stack, capturas e instalación rápida |
| `package.json` / `.npmrc` | Configuración Node | Dependencias, scripts y políticas estrictas de motor (`engine-strict=true`, Node >= 22) |
| `next.config.ts` | Configuración Next.js | Configuración standalone, Turbopack, `next-intl` y cabeceras de seguridad CSP |
| `tsconfig.json` | Configuración TS | Configuración de compilador TypeScript estricto y alias `@/*` |
| `eslint.config.mjs` | Linter | Configuración flat de ESLint 9 + Next.js |
| `postcss.config.mjs` | Estilos | Configuración PostCSS para Tailwind CSS v4 |
| `vercel.json` | Despliegue | Desactiva auto-deploy nativo de Git (`deploymentEnabled: false`) |
| `.env.example` | Entorno | Plantilla documentada de variables de entorno |

---

## 🗄️ 4. Esquema de Base de Datos

### Diagrama de Relaciones (ER)

```mermaid
erDiagram
    auth_users ||--o| profiles : "has"
    profiles ||--o{ orders : "places"
    profiles ||--o{ favorites : "saves"
    profiles ||--o{ error_reports : "submits"
    auth_users ||--o{ pending_checkout : "initiates"
    auth_users ||--o{ analytics_events : "generates"
    categories ||--o{ product_categories : "tagged in"
    products ||--o{ product_categories : "belongs to"
    categories ||--o{ bundle_categories : "tagged in"
    bundles ||--o{ bundle_categories : "belongs to"
    products ||--o{ bundle_items : "contained in"
    bundles ||--o{ bundle_items : "groups"
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "referenced in"
    appointment_slots ||--o{ orders : "reserved in"
    coupons ||--o{ orders : "applies to"
    coupons ||--o{ coupon_usages : "tracks"
    profiles ||--o{ coupon_usages : "uses"
    orders ||--o{ coupon_usages : "references"
    profiles ||--o{ notification_reads : "reads"
    notifications ||--o{ notification_reads : "tracked in"
    external_products ||--o{ favorites : "favorited"
```

### Detalle de las 23 Tablas Públicas

#### 1. `profiles`
Perfiles de usuario vinculados a `auth.users`.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | UUID PK | Referencia a `auth.users(id)` |
| `full_name` | TEXT | Nombre visible ("Usuario"/"User" si vacío) |
| `avatar_url` | TEXT | URL del avatar en Storage |
| `phone` | TEXT | Teléfono (único no nulo vía índice parcial) |
| `role` | TEXT | `customer` o `admin` |
- **RLS**: Lectura/escritura solo del propio perfil.
- **Triggers**: `handle_new_user()` (auto-creación) y `preserve_role_on_update()` (impide escalación de privilegios).

#### 2. `categories`
Categorías bilingües del catálogo.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | Identificador único |
| `slug` | TEXT UNIQUE | Identificador URL |
| `name_es` / `name_en` | TEXT | Nombre en español e inglés |

#### 3. `products`
Tabla unificada para **Servicios Técnicos** (`item_type = 'service'`) y **Productos Físicos Propios TechnoFix** (`item_type = 'product'`).
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | Identificador único |
| `item_type` | TEXT | `'service'` (default) o `'product'` (migración `00014`) |
| `name_es` / `name_en` | TEXT | Nombre bilingüe |
| `description_es` / `description_en` | TEXT | Descripción detallada bilingüe |
| `slug` | TEXT UNIQUE | URL amigable |
| `price` / `original_price` | NUMERIC | Precio actual y precio anterior (tachado) |
| `stock` | INTEGER | Inventario disponible |
| `image_url` | TEXT | Imagen principal (sincronizada con `images[0]`) |
| `images` | JSONB | Array de hasta 5 URLs para la galería reel (`[]` por defecto, migración `00015`) |
| `category_id` | INTEGER FK | Categoría principal (compatibilidad legacy) |
| `active` | BOOLEAN | Soft-delete (`true` = visible) |
| `has_variations` | BOOLEAN | Indica si ofrece variantes |
| `variations` | JSONB | Array: `[{id, name_es, name_en, price_modifier}]` (precio absoluto) |
| `tag_shipping_es/en` | TEXT | Etiqueta personalizada de envío/modalidad |
| `tag_warranty_es/en` | TEXT | Etiqueta personalizada de garantía |
| `tag_return_es/en` | TEXT | Etiqueta personalizada de devolución/soporte |

> **⚠️ PostgREST Disambiguation**: `products` tiene dos relaciones con `categories` (`category_id` FK y `product_categories`). Para embeber vía FK usa `.select("*, categories!category_id(...)")`.

#### 4. `product_categories`
Tabla puente muchos-a-muchos entre `products` y `categories` (`product_id`, `category_id`).

#### 5. `coupons`
Cupones de descuento promocionales.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | |
| `code` | TEXT UNIQUE | Código en mayúsculas |
| `discount_type` | TEXT | `percentage` o `fixed` |
| `discount_value` | NUMERIC | Porcentaje o monto en MXN |
| `min_order_amount` | NUMERIC | Monto mínimo de compra |
| `usage_limit` / `used_count` | INTEGER | Límite global y contador atómico |
| `max_uses_per_user` | INTEGER | Límite por cliente (DEFAULT 1) |
| `valid_until` | TIMESTAMPTZ | Vigencia |
| `user_id` | UUID FK | Cupón exclusivo para un usuario (NULL = público) |
| `active` | BOOLEAN | Visibilidad individual |

#### 6. `coupon_usages`
Historial auditable de redención de cupones (`id`, `coupon_id`, `user_id`, `order_id`, `used_at`).

#### 7. `bundles`
Paquetes promocionales compuestos por múltiples servicios/productos (`id`, `name_es/en`, `description_es/en`, `slug`, `price`, `original_price`, `image_url`, `active`, `tag_label_1..3_es/en`).

#### 8. `bundle_categories`
Tabla puente entre `bundles` y `categories` (`bundle_id`, `category_id`).

#### 9. `bundle_items`
Artículos contenidos en cada paquete (`id`, `bundle_id`, `product_id`, `quantity`).

#### 10. `orders`
Pedidos generados por los clientes.
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | SERIAL PK | Número de orden |
| `user_id` | UUID FK | Cliente propietario |
| `status` | TEXT | `pending`, `processing`, `shipped`, `delivered`, `cancelled` |
| `total` | NUMERIC | Total calculado de la orden |
| `charged_amount` | NUMERIC(10,2) | Monto efectivamente cobrado en Stripe (100% o anticipo 50%, migración `00012`) |
| `coupon_id` | INTEGER FK | Cupón aplicado |
| `shipping_address` | JSONB | Datos de contacto, dirección, `service_type` y comentarios |
| `appointment_slot_id` | INTEGER FK | Referencia a `appointment_slots` |
| `appointment_date` / `appointment_time` | DATE / TEXT | Fecha y hora de la cita |
| `rescheduled` | BOOLEAN | Indica si el cliente ya utilizó su único cambio de cita (`00007`) |
| `payment_method` | TEXT | `transfer`, `cash`, `card`, `paypal`, `mercadopago` |
| `hidden_by_user` / `hidden_by_admin` | BOOLEAN | Ocultación lógica en historial de cliente o panel admin |

#### 11. `order_items`
Líneas de detalle de cada orden (`id`, `order_id`, `product_id`, `quantity`, `price_at_time`, `selected_variation` JSONB). Cuando proviene de un paquete expandido, `selected_variation` almacena `{"_bundle_id": X, "_bundle_name": "..."}`.

#### 12. `appointment_slots`
Bloques de horario para citas técnicas (`id`, `date`, `start_time`, `end_time`, `is_active`, `source`).

#### 13. `notifications` y 14. `notification_reads`
Sistema de notificaciones por usuario o globales (`user_id IS NULL`) y control de lectura por usuario.

#### 15. `external_products` y 16. `favorites`
Catálogo de productos de afiliados (Mercado Libre / Amazon) con `external_url`, `sync_url`, `store_name`, `store_product_id`, `last_synced_at`, `sync_enabled`, y tabla de favoritos por usuario.

#### 17. `admin_keys` y 18. `master_keys`
- `admin_keys`: llaves dinámicas temporales (SHA-256) para desbloquear `/admin/bd`.
- `master_keys`: almacena el hash bcrypt (`pgcrypto`) de la clave maestra para MFA en `/admin/keys`.

#### 19. `payment_settings`
Registro singleton (`id = 1`) con la configuración comercial global:
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | INTEGER PK | Siempre `1` |
| `accept_cash` / `accept_paypal` / `accept_mercadopago` | BOOLEAN | Métodos tradicionales |
| `accept_stripe` | BOOLEAN | Habilita cobro con tarjeta vía Stripe Checkout (`00011`) |
| `coupons_enabled` | BOOLEAN | Interruptor global que muestra/oculta cupones en toda la tienda (`00014`) |
| `min_percentage` | NUMERIC | Porcentaje mínimo de anticipo para servicios/citas (default `50`) |
| `bank_name` / `account_holder` / `interbank_key` | TEXT | Datos bancarios SPEI |

#### 20. `rate_limits`
Control de límite de peticiones por ventana de tiempo (`key`, `count`, `expires_at`).

#### 21. `error_reports` (Migración `00010`)
Reportes de problemas enviados desde el modal del footer (`id`, `user_id`, `name`, `email`, `subject`, `status` [`pending` | `reviewed` | `resolved`], `created_at`).

#### 22. `pending_checkout` (Migración `00011`)
Estado temporal de pre-orden durante el redireccionamiento a Stripe Checkout (`id` UUID, `user_id`, `checkout_data` JSONB, `stripe_session_id`, `stripe_payment_intent_id`, `order_id`, `created_at`, `expires_at`).

#### 23. `analytics_events` (Migración `00013`)
Almacén de eventos de comportamiento y tráfico (`id` UUID, `user_id`, `session_id`, `event_type`, `event_properties` JSONB, `page_url`, `referrer`, `user_agent`, `ip_address` INET, `created_at`).

### Funciones RPC en PostgreSQL

| Función | Propósito | Definida en |
|---|---|---|
| `handle_new_user()` | Trigger: crea perfil en `public.profiles` al registrarse | `schema.sql` |
| `preserve_role_on_update()` | Trigger: impide que un usuario cambie su propio `role` | `schema.sql` |
| `check_user_exists(p_email, p_phone)` | Verifica duplicados de correo y teléfono antes del registro | `schema.sql` |
| `verify_master_key(plain_password)` | Valida clave maestra contra hash bcrypt en `master_keys` | `schema.sql` |
| `set_master_key(plain_password)` | Inserta nuevo hash bcrypt en `master_keys` | `schema.sql` |
| `increment_rate_limit(p_key, p_limit, p_window_ms)` | Rate limiting atómico sin estado en servidor | `schema.sql` / `00006` |
| `use_coupon(p_coupon_id, p_user_id, p_order_id)` | Consumo atómico de cupón con bloqueo `FOR UPDATE` | `schema.sql` |
| `execute_sql(sql_query)` | Ejecuta consultas de solo lectura (`SELECT/SHOW/EXPLAIN`) en `/admin/bd` | `schema.sql` |
| `create_order(...)` | Crea orden atómicamente, expande paquetes y consume cupón | `00009_create_order_atomic.sql` |
| `insert_analytics_event(...)` | Inserta evento de analítica web | `00013_analytics.sql` |

### Historial de Migraciones (`supabase/migrations/`)

| Archivo | Descripción |
|---|---|
| `00006_rate_limits.sql` | Tabla `rate_limits` y función RPC `increment_rate_limit` |
| `00007_rescheduled_flag.sql` | Columna `rescheduled` en `orders` (límite de 1 reagendamiento) |
| `00008_coupon_unique_constraint.sql` | Restricción de unicidad en `coupon_usages` |
| `00009_create_order_atomic.sql` | RPC `create_order` transaccional con expansión de paquetes y metadatos `_bundle_id` |
| `00010_error_reports.sql` | Tabla `error_reports` con políticas RLS para clientes y administradores |
| `00011_stripe_checkout.sql` | Columna `accept_stripe` en `payment_settings` y tabla `pending_checkout` |
| `00012_payment_tracking.sql` | Columna `charged_amount` en `orders` para pagos parciales/completos |
| `00013_analytics.sql` | Tabla `analytics_events`, índices y RPC `insert_analytics_event` |
| `00014_local_products_and_coupons_toggle.sql` | Columna `item_type` (`service`/`product`) en `products` y `coupons_enabled` en `payment_settings` |
| `00015_product_images_reel.sql` | Columna `images JSONB` en `products` para galería reel multi-imagen |

---

## 📡 5. Catálogo de Endpoints API

### Endpoints Públicos y de Clientes Autenticados

| Método y Ruta | Autenticación | Descripción |
|---|---|---|
| `GET /api/payment-settings` | Pública | Retorna métodos de pago activos (`accept_stripe`, `accept_cash`, etc.), `min_percentage`, datos SPEI y `coupons_enabled`. |
| `GET /api/appointments/slots?year=YYYY&month=M` | Pública | Retorna slots disponibles del mes indicado. |
| `GET /api/appointments/occupied?date=YYYY-MM-DD` | Pública | IDs de slots ocupados en esa fecha (acepta `exclude_order_id` al reagendar). |
| `POST /api/coupons/validate` | Sesión | Valida código de cupón, monto mínimo, expiración, exclusividad y límite por usuario. |
| `GET /api/coupons/usages` | Sesión | Historial de cupones usados por el usuario actual. |
| `POST /api/orders` | Sesión | Crea una orden local (transferencia/efectivo) invocando el RPC atómico `create_order`. |
| `GET /api/orders/[id]/pdf` | Sesión / Admin | Renderiza y descarga el comprobante PDF de la orden. |
| `PUT /api/orders/[id]/reschedule` | Sesión | Reagenda cita de una orden (verifica `rescheduled !== true` y marca `rescheduled = true`). |
| `POST /api/create-checkout-session` | Sesión | Guarda pre-orden en `pending_checkout` y crea sesión en Stripe Checkout (`mode: "payment"`). |
| `GET /api/stripe-session?session_id=...` | Sesión | Verifica el estado del pago en Stripe; si el webhook aún no procesó la orden y `payment_status === "paid"`, la crea de forma idempotente. |
| `POST /api/stripe-webhook` | Firma Stripe | Recibe `checkout.session.completed`, valida `STRIPE_WEBHOOK_SECRET`, ejecuta `create_order` y registra `charged_amount`. |
| `POST /api/analytics/track` | Pública | Registra eventos (`page_view`, `add_to_cart`, `purchase`, etc.) en `analytics_events`. |
| `POST /api/error-reports` | Pública / Sesión | Registra un reporte de error enviado desde `ErrorReportModal`. |
| `GET \| POST \| DELETE /api/favorites` | Sesión | Lista, agrega o elimina productos externos favoritos del usuario. |
| `GET \| PATCH /api/notifications` | Sesión | Obtiene notificaciones pendientes o las marca como leídas. |
| `POST /api/profile/upload-avatar` | Sesión | Sube avatar recortado en WebP al bucket `avatars`. |
| `GET \| POST /api/ml-callback` | Admin / OAuth | Callback OAuth2 con PKCE para Mercado Libre. |

### Endpoints de Administración (`/api/admin/*`)
Todos ejecutan `verifyAdminAccess(request)` (JWT en cookies + verificación de rol `admin` en BD + validación CSRF Origin/Referer + rate limit de 120 req/min).

| Método y Ruta | Descripción |
|---|---|
| `GET /api/admin/dashboard` | Conteos globales de productos, paquetes, cupones, órdenes, usuarios y citas. |
| `GET /api/admin/analytics?range=7d\|30d\|90d` | KPIs de tráfico, visitantes únicos, tasa de conversión, top páginas y eventos. |
| `GET \| POST \| PUT \| DELETE /api/admin/products` | CRUD de servicios (`?type=service`) y productos propios (`?type=product`). Sincroniza `product_categories` y el array `images` JSONB (asignando `images[0]` a `image_url`). |
| `GET \| POST \| PUT \| DELETE /api/admin/bundles` | CRUD de paquetes promocionales, items contenidos y categorías. |
| `GET \| POST \| PUT \| DELETE /api/admin/external-products` | CRUD de productos afiliados externos con detección automática de tienda. |
| `GET \| POST \| PUT \| DELETE /api/admin/categories` | CRUD de categorías bilingües. |
| `GET \| POST \| PUT \| DELETE /api/admin/coupons` | CRUD de cupones de descuento. |
| `GET \| DELETE /api/admin/coupons/usages` | Consulta usos por cupón y permite resetear usos de un cliente. |
| `GET \| PUT /api/admin/orders` | Listado enriquecido de órdenes, edición de estado, dirección, cita y CRUD batch de `order_items` con recálculo de total. |
| `GET \| POST \| PUT \| DELETE /api/admin/appointments` | Creación masiva, activación/desactivación y borrado de horarios de citas. |
| `GET \| PUT /api/admin/payment-settings` | Actualiza métodos de pago (`accept_stripe`, etc.), `coupons_enabled`, `min_percentage` y datos SPEI. |
| `GET \| PATCH /api/admin/error-reports` | Filtra reportes de error por estado y actualiza a `pending`, `reviewed` o `resolved`. |
| `GET \| POST \| PUT \| DELETE /api/admin/notifications` | Gestión de notificaciones globales o dirigidas. |
| `GET \| PATCH /api/admin/users` | Listado de usuarios y reseteo administrativo de contraseñas. |
| `POST /api/admin/upload-image` | Subida validada (MIME + máx 5 MB) al bucket `product-images`. |
| `GET \| DELETE /api/admin/storage-audit` | Detecta y elimina archivos huérfanos en `product-images` y `avatars`. |
| `POST /api/admin/database` | Ejecuta consultas SQL de solo lectura vía `execute_sql`. |
| `GET /api/admin/database/tables` | Lista tablas y columnas vía `table_columns`. |
| `POST /api/admin/database/table-data` | Explorador paginado con búsqueda por columna. |
| `POST /api/admin/database/readonly-queries` | Ejecución de consultas de diagnóstico predefinidas. |
| `POST /api/admin/database/export` | Exportación DDL/DML de tablas seleccionadas. |
| `GET \| POST /api/admin/database/admin-scripts` | Scripts de mantenimiento de base de datos. |
| `GET \| POST \| DELETE /api/admin/keys` | Gestión de llaves dinámicas temporales (requiere MFA de clave maestra para revelar). |
| `POST /api/admin/validate-key` | Verifica validez de llave dinámica para abrir `/admin/bd`. |
| `GET /api/admin/check-master-password` | Verifica si existe un hash configurado en `master_keys`. |
| `POST /api/admin/verify-master-password` | Valida clave maestra vía RPC `verify_master_key` (rate-limited a 5 intentos/min). |

---

## 🔒 6. Seguridad y Control de Acceso

### 1. Middleware Unificado (`src/proxy.ts`)
1. **i18n**: aplica enrutamiento de `next-intl` (`localePrefix: "as-needed"`).
2. **Auth Guard**: `/perfil`, `/checkout` y `/admin` redirigen a `/login?redirect=...` si no existe sesión válida.
3. **Admin Guard**: `/admin/*` verifica `profile.role === "admin"`; si no cumple, redirige a `/`.

### 2. Validación en API (`src/lib/api-auth.ts`)
- **Soporte de Cookies Chunked**: `getAccessTokenFromCookies()` reconstruye correctamente tokens divididos en fragmentos (`sb-{ref}-auth-token.0`, `.1`, etc.) filtrando por el `projectRef` exacto del entorno activo.
- **CSRF**: verifica cabeceras `Origin` o `Referer` en métodos mutables (`POST`, `PUT`, `DELETE`, `PATCH`).
- **Rate Limiting**: 120 req/min en rutas admin y límites estrictos (5 req/min) en creación de órdenes, checkout y validación de clave maestra.

### 3. Tres Clientes Supabase (`src/lib/supabase/`)
| Cliente | Archivo | Contexto | RLS |
|---|---|---|---|
| Browser | `client.ts` | Componentes `"use client"` | Respeta RLS |
| Server | `server.ts` | Server Components / Route Handlers con sesión | Respeta RLS |
| Service | `service.ts` | Operaciones privilegiadas en API Routes | **Bypass RLS (`service_role`)** |

### 4. Protección del Panel de Base de Datos (`/admin/bd` y `/admin/keys`)
- El acceso a `/admin/bd` exige siempre una **llave dinámica activa**.
- El generador `/admin/keys` está oculto y se abre con `Ctrl + Alt + K` en escritorio o **pulsación larga de 5 segundos con 2 dedos** sobre el logo en el panel admin móvil.
- La clave maestra se almacena encriptada con bcrypt (`pgcrypto`) en la tabla `master_keys` y se verifica mediante el RPC `verify_master_key`.

---

## 🎨 7. Sistema de Diseño (Tailwind CSS v4)

Definido en `src/app/globals.css` con soporte reactivo para modo oscuro y claro:
- `--accent-mint`: `#00F5A0` (oscuro) / `#00A878` (claro)
- `--accent-cyan`: `#06B6D4` (oscuro) / `#0E7490` (claro)
- `--accent-magenta`: `#D946EF` (oscuro) / `#C026D3` (claro)
- Utilidades de resplandor: `shadow-neon-mint`, `shadow-neon-magenta`, `filter-glow-mint`, `animate-pulse-glow`.

![Landing Cyberpunk](./screenshots/01-home-hero.png)

### Catálogo de Servicios con Variantes y Productos con Galería Reel

![Detalle de Servicio y Variantes](./screenshots/02-servicios-detalle.png)

![Catálogo Híbrido de Productos](./screenshots/03-productos-reel.png)

---

## 🛒 8. Estado Global y Contextos

- **`cartStore.ts` (Zustand + `localStorage`)**: identifica cada línea por la tupla `(product_id, isBundle, selectedVariation?.id)`. Distingue entre servicios (`item_type: "service"`) y productos físicos (`item_type: "product"`) para determinar si el checkout requiere agendar cita.
- **`AuthContext.tsx`**: sincroniza sesión de Supabase, perfil y rol sin bloqueos de renderizado.
- **`ToastContext.tsx` + `toastApiError()`**: traduce errores devueltos por la API mediante `errorKey` en ambos idiomas.
- **`ThemeContext.tsx`**: alterna entre modo oscuro (default) y claro persistiendo la preferencia.

---

## 🌐 9. Internacionalización

- **Configuración**: `src/i18n/routing.ts` (`es` por defecto sin prefijo, `en` con prefijo `/en`).
- **Regla de oro**: importar `Link`, `redirect`, `usePathname` y `useRouter` exclusivamente desde `@/i18n/routing`.
- **27 Namespaces en `messages/{es,en}/`**:
  `admin`, `appointmentPicker`, `appointments`, `auth`, `bundle`, `cartOffcanvas`, `checkout`, `common`, `coupon`, `deleteConfirm`, `errorReport`, `externalProduct`, `externalProductsCatalog`, `footer`, `hero`, `imageUpload`, `mobileDebug`, `notifications`, `pages`, `passwordStrength`, `portraitGuard`, `product`, `productCatalog`, `profile`, `promo`, `recovery`, `statusBadge`.

---

## 🚀 10. Despliegue y SEO

- **Sitemap (`src/app/sitemap.ts`)** y **Robots (`src/app/robots.ts`)** generados dinámicamente.
- **CI/CD**: GitHub Actions (`.github/workflows/preview.yml` para `main` y `production.yml` para `production`). `vercel.json` mantiene `deploymentEnabled: false` para impedir despliegues automáticos fuera del pipeline.

---

## 📄 11. Generación de Tickets PDF

- Renderizado en servidor con `@react-pdf/renderer` (`src/components/TicketPDF.tsx`).
- Tipografía **JetBrains Mono** y logo vectorial SVG.
- Agrupa automáticamente los artículos pertenecientes a paquetes promocionales e indica el monto cobrado (`charged_amount`) y saldo pendiente cuando aplica anticipo.

![Comprobante de Compra y Descarga PDF](./screenshots/05-ticket-pdf.png)

---

## 💳 12. Métodos de Pago y Stripe Checkout

### Configuración en `/admin/cobros` (`payment_settings`)
Permite habilitar o deshabilitar en tiempo real:
- **Stripe Checkout (`accept_stripe`)**: cobro seguro con tarjeta de crédito/débito.
- **Transferencia SPEI**: muestra banco, titular y CLABE interbancaria.
- **Efectivo (`accept_cash`)**, **PayPal (`accept_paypal`)** y **Mercado Pago (`accept_mercadopago`)**.
- **Porcentaje mínimo de anticipo (`min_percentage`)**: configurable (por defecto `50%`).

### Lógica de Cobro Total vs. Anticipo en Stripe
1. **Solo productos físicos (`item_type === 'product'`)**: se cobra siempre el **100%** del total.
2. **Servicios técnicos o paquetes con cita**: el cliente puede elegir en `/checkout` entre pagar el **100% del total** o el **anticipo mínimo (`min_percentage`, ej. 50%)**.
3. **Flujo de confirmación dual (Webhook + Fallback)**:
   - `POST /api/create-checkout-session` guarda el payload en `pending_checkout` y redirige a Stripe.
   - Al completarse el pago, `POST /api/stripe-webhook` recibe `checkout.session.completed`, ejecuta el RPC `create_order` y guarda `charged_amount` en `orders`.
   - Si el usuario llega a `/stripe/success` antes de que el webhook termine (o en desarrollo local sin listener), `GET /api/stripe-session` verifica la sesión directamente contra la API de Stripe y procesa la orden de forma idempotente.

![Vista de Checkout Inteligente](./screenshots/04-checkout-stripe.png)

---

## 🇲🇽 13. Estandarización de Moneda

Toda cifra monetaria utiliza `formatPrice()` de `src/lib/formatPrice.ts`:
```typescript
formatPrice(1250)      // → "$1,250.00 MXN"
formatPriceValue(1250) // → "$1,250.00"
```

---

## 🔑 14. Flujo de Recuperación de Contraseña

Compuesto por `/recuperar-password` (envío de enlace con `resetPasswordForEmail`) y `/reset-password` (captura de sesión `PASSWORD_RECOVERY`, validación con `PasswordStrength` y actualización vía `supabase.auth.updateUser`).

---

## 📜 15. Términos y Privacidad

Página `/terminos` adaptada a la **LFPDPPP** (México) en español e inglés, detallando datos recolectados, derechos ARCO, uso de cookies de sesión y medidas de seguridad RLS/SSL.

---

## 🖥️ 16. Panel de Administración (15 Módulos)

| Ruta | Módulo | Capacidades Principales |
|---|---|---|
| `/admin` | **Dashboard** | 6 KPIs globales con acceso directo a cada módulo. |
| `/admin/analiticas` | **Analíticas Web** | Tráfico, visitantes únicos, conversión, gráficas Recharts y tabla de eventos en tiempo real (`7d`, `30d`, `90d`). |
| `/admin/servicios` | **Servicios** | CRUD de servicios (`item_type = 'service'`), variantes con precio absoluto, multi-categorías, galería de imágenes y exportación PNG con QR. |
| `/admin/productos` | **Productos TechnoFix** | CRUD de productos físicos (`item_type = 'product'`), galería reel de hasta 5 fotos (`MultiImageUpload`), control de stock y exportación PNG (usando la primera imagen). |
| `/admin/paquetes` | **Paquetes** | CRUD de bundles combinando múltiples servicios/productos, etiquetas promocionales y exportación PNG. |
| `/admin/productos-externos` | **Productos Externos** | CRUD de productos afiliados (Mercado Libre / Amazon), actualización masiva de precios y exportación PNG. |
| `/admin/ordenes` | **Órdenes** | Gestión de pedidos, visualización agrupada de paquetes (`OrderItemsDisplay`), indicador de pago completo/anticipo (`charged_amount`), edición de items/cita y descarga PDF. |
| `/admin/citas` | **Citas** | Generación masiva de slots horarios (día único, rango, laborables del año, fines de semana). |
| `/admin/cupones` | **Cupones** | CRUD de cupones, interruptor global `coupons_enabled` (oculta/muestra cupones en la web pública), switch individual e historial de usos. |
| `/admin/cobros` | **Cobros** | Toggles para Stripe, SPEI, Efectivo, PayPal, Mercado Pago y porcentaje mínimo de anticipo. |
| `/admin/notificaciones` | **Notificaciones** | Envío de avisos globales o por usuario específico. |
| `/admin/usuarios` | **Usuarios** | Directorio de clientes/admins y reseteo directo de contraseña. |
| `/admin/reportes` | **Reportes de Errores** | Bandeja de incidencias enviadas por usuarios con filtro por estado (`pending`, `reviewed`, `resolved`). |
| `/admin/auditoria` | **Auditoría Storage** | Escaneo y eliminación por lotes de imágenes huérfanas en Supabase Storage. |
| `/admin/bd` y `/admin/keys` | **Base de Datos y Llaves** | Consola SQL de solo lectura, navegador de tablas, exportación DDL/DML y generación de llaves dinámicas protegidas con `master_keys`. |

![Exportación de Tarjeta Promocional con QR](./screenshots/07-admin-productos-qr.png)

---

## 🔄 17. Sincronización de Precios Mercado Libre

Los productos externos almacenan tanto `external_url` (enlace de afiliado `meli.la` para el botón público de compra) como `sync_url` (URL canónica del producto para extracción de precio mediante JSON-LD y expresiones regulares).

---

## 👥 18. Configuración de Usuarios de Prueba

Registrar desde `/login` y confirmar/elevar privilegios en el SQL Editor:
```sql
UPDATE auth.users SET email_confirmed_at = now()
WHERE email IN ('admin@technofix.com', 'cliente@technofix.com');

UPDATE public.profiles SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@technofix.com');
```

---

## 📝 19. Convenciones y Buenas Prácticas

1. **`"use client"`**: declararlo únicamente cuando el componente utilice hooks, contextos o eventos del navegador.
2. **Imports absolutos**: usar siempre `@/` (`src/`).
3. **Navegación i18n**: usar `Link`, `useRouter`, `usePathname` y `redirect` de `@/i18n/routing`.
4. **Moneda**: formatear siempre con `formatPrice()` de `@/lib/formatPrice`.
5. **Imágenes**: usar `MultiImageUpload` para productos/servicios con galería reel y `ImageUpload` para imagen única.

---

## 💬 20. Integración WhatsApp

`src/lib/notifications.ts` y `src/lib/order-items.ts` generan mensajes en texto plano UTF-8 compatibles con cualquier cliente de WhatsApp, agrupando paquetes bajo el encabezado `PAQUETE: [Nombre]` e incluyendo desglose de anticipo Stripe cuando `charged_amount < total`.

---

## 🛍️ 21. Flujo Atómico de Creación de Orden

Tanto el checkout tradicional (`POST /api/orders`) como el pago por tarjeta (`POST /api/stripe-webhook` y `GET /api/stripe-session`) delegan la creación del pedido a la función RPC `public.create_order` (`supabase/migrations/00009_create_order_atomic.sql`):

1. **Transacción única en PostgreSQL**: si cualquier paso falla, toda la transacción hace rollback automáticamente.
2. **Expansión de Paquetes con Metadatos**: cuando un ítem tiene `isBundle: true`, el RPC consulta `bundle_items` y `products`, insertando cada artículo componente en `order_items` y adjuntando en `selected_variation` los campos `{"_bundle_id": <id>, "_bundle_name": "<nombre>"}`.
3. **Reconstrucción Visual (`src/lib/order-items.ts`)**: la utilidad `groupOrderItems()` y el componente `<OrderItemsDisplay />` leen `_bundle_id` y agrupan visualmente los productos bajo el título de su paquete tanto en `/admin/ordenes` como en `/mis-citas` y el ticket PDF.
4. **Consumo Atómico de Cupón**: dentro de la misma transacción se valida y registra el uso del cupón con bloqueo de fila (`FOR UPDATE`).

---

## 📊 22. Sistema de Analíticas Web

1. **Captura automática (`src/components/AnalyticsInitializer.tsx`)**: montado en el layout principal, escucha cambios de ruta con `usePathname()` y dispara eventos `page_view` vía `trackEvent()` (`src/lib/useAnalytics.ts`).
2. **Persistencia (`POST /api/analytics/track`)**: almacena el evento en `public.analytics_events` junto con `session_id`, `user_id` (si hay sesión), `page_url`, `referrer`, `user_agent` e IP.
3. **Visualización (`/admin/analiticas`)**: consulta `GET /api/admin/analytics?range=7d|30d|90d` y presenta tarjetas de métricas (Eventos Totales, Visitantes Únicos, Vistas de Página, Tasa de Conversión), gráficas de barras y pastel con **Recharts**, y tabla de actividad reciente con auto-refresh cada 30 segundos.

![Panel de Analíticas Web](./screenshots/06-admin-analiticas.png)

---

## 🚨 23. Sistema de Reporte de Errores

1. **Acceso Público (`src/components/ErrorReportModal.tsx`)**: botón *"Reportar un problema"* ubicado en el `Footer`. Si el usuario está autenticado, pre-llena automáticamente su nombre y correo electrónico.
2. **Almacenamiento (`POST /api/error-reports`)**: inserta el reporte en `public.error_reports` con estado inicial `pending`.
3. **Gestión Administrativa (`/admin/reportes`)**: permite a los administradores filtrar reportes por estado (`pending`, `reviewed`, `resolved`) y actualizar su seguimiento mediante `PATCH /api/admin/error-reports`.

![Gestión de Reportes de Error](./screenshots/08-admin-bd-reportes.png)

---

## 📸 24. Guía Visual e Inventario de Capturas

Para mantener una documentación visual uniforme y profesional, todas las capturas del proyecto deben ubicarse en `docs/screenshots/` siguiendo esta matriz técnica:

| Archivo Destino | URL / Vista a Capturar | Resolución y Tema | Elementos Clave que Deben Apreciarse |
|---|---|---|---|
| `docs/screenshots/01-home-hero.png` | `/` | `1440×900` (Oscuro) | Navbar con logo cyberpunk, selector de idioma/tema, Hero principal con resplandor neón menta y tarjetas de categorías. |
| `docs/screenshots/02-servicios-detalle.png` | `/servicios/[slug]` | `1440×900` (Oscuro) | Galería reel del servicio, selector de variantes con cambio de precio en vivo y etiquetas de garantía/envío. |
| `docs/screenshots/03-productos-reel.png` | `/productos` | `1440×900` (Oscuro) | Sección **Productos TechnoFix** con flechas del carrusel reel en la tarjeta, divisor visual neón y sección **Productos Externos**. |
| `docs/screenshots/04-checkout-stripe.png` | `/checkout` | `1440×900` (Oscuro) | Calendario `AppointmentPicker`, resumen de carrito con cupón aplicado y selector de pago Stripe (100% vs Anticipo 50%). |
| `docs/screenshots/05-ticket-pdf.png` | `/mis-citas/[orderId]/ticket` | `1440×900` (Oscuro) | Comprobante web con `OrderItemsDisplay` (paquetes agrupados), desglose de pago Stripe y botón de descarga PDF / envío WhatsApp. |
| `docs/screenshots/06-admin-analiticas.png` | `/admin/analiticas` | `1440×900` (Oscuro) | Tarjetas KPI (vistas, visitantes, conversión), gráficas Recharts de páginas más visitadas y distribución de eventos. |
| `docs/screenshots/07-admin-productos-qr.png` | `/admin/productos` | `1440×900` (Oscuro) | Modal de edición con `MultiImageUpload` (3–5 fotos cargadas) y modal de exportación PNG (9:16 y 16:9) con código QR. |
| `docs/screenshots/08-admin-bd-reportes.png` | `/admin/bd` y `/admin/reportes` | `1440×900` (Oscuro) | Consola SQL de solo lectura con resultados tabulares y bandeja de reportes de error con filtros de estado. |

---

<div align="center">
  <sub>Guía Oficial de Desarrollo • <strong>TechnoFix Solutions</strong> • v3.0</sub>
  <br/>
  <sub>Documentación sincronizada con el código fuente y las migraciones 00001–00015.</sub>
</div>

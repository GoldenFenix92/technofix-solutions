# 🛠️ Guía de Desarrollo Detallada – TechnoFix Solutions

---

## 🧭 1. Visión General del Sistema

**TechnoFix Solutions** es una plataforma de comercio electrónico premium con temática y estética cyberpunk. La arquitectura está diseñada sobre la base de **Next.js 16 (App Router)**, utilizando **TypeScript** para un tipado estricto, **Tailwind CSS v4** para el diseño responsivo y efectos visuales de neón/glassmorphism, y **Supabase** como backend unificado (Base de datos PostgreSQL, Autenticación y Almacenamiento).

### Características Clave de la Arquitectura
* **Enrutamiento por Idioma (i18n):** Implementación dinámica usando `next-intl` con prefijo `"as-needed"`.
* **Renderizado Híbrido (SSR + CSR):** Páginas optimizadas para SEO en el servidor con interactividad enriquecida en el cliente.
* **Seguridad por RLS:** Políticas de Row Level Security directamente en la base de datos de Supabase.
* **Middleware Unificado:** Interceptación centralizada de peticiones para validaciones de rol, sesión e idioma.

---

## 📦 2. Stack Tecnológico & Dependencias

El proyecto se compone de las siguientes tecnologías core:

| Componente | Tecnología | Propósito / Configuración |
| :--- | :--- | :--- |
| **Framework Web** | Next.js 16.2.6 | App Router, Turbopack, SSR, API Routes, Sitemaps |
| **Lenguaje** | TypeScript 5 | Tipado estricto, interfaces compartidas |
| **Motor de Estilos** | Tailwind CSS v4.3.0 | Estilos base, variables CSS, utilidades de glow neón |
| **Procesador CSS** | PostCSS 8 + Autoprefixer | Prefijos automáticos y procesamiento CSS moderno |
| **Base de Datos** | Supabase PostgreSQL | Gestión relacional, RLS, triggers en PL/pgSQL |
| **Autenticación** | Supabase Auth | Flujo de contraseñas y Google OAuth unificado |
| **Almacenamiento** | Supabase Storage | Buckets públicos `product-images` y `avatars` para assets |
| **Estado Global** | Zustand 5.0.13 | Gestión de carrito, persistencia local (localStorage) |
| **Localización** | next-intl 4.12.0 | Traducciones estructuradas por archivo JSON |
| **Icons** | Lucide React 1.16.0 | Conjunto consistente de íconos vectoriales |
| **Generador PDF** | @react-pdf/renderer | Renderizado de plantillas de tickets de órdenes en el servidor |

---

## 📁 3. Estructura de Carpetas Explicada

El repositorio sigue la convención estándar de Next.js App Router con código fuente contenido dentro del directorio `src/`:

```plaintext
src/
├── app/
│   ├── [locale]/           # Páginas localizadas por idioma
│   │   ├── (public)/       # Vistas de la tienda (catálogo, cupones, citas, checkout)
│   │   │   ├── page.tsx    # Landing page principal
│   │   │   ├── servicios/  # Catálogo y detalle de servicios (antes productos)
│   │   │   ├── productos/  # Productos externos (enlaces a tiendas externas)
│   │   │   ├── paquetes/   # Páginas de paquetes promocionales (bundles)
│   │   │   ├── terminos/   # Aviso de Privacidad (LFPDPPP)
│   │   │   ├── recuperar-password/ # Solicitud de restablecimiento de contraseña
│   │   │   └── reset-password/     # Formulario de nueva contraseña
│   │   ├── admin/          # Panel de control de administración
│   │   │   ├── layout.tsx  # Layout con barra lateral administrativa
│   │   │   ├── servicios/  # CRUD de servicios (antes productos)
│   │   │   ├── productos-externos/ # CRUD de productos externos + exportación de imágenes
│   │   │   ├── bd/         # Panel de Base de Datos y Consola SQL (protegido)
│   │   │   ├── keys/       # Gestión de claves dinámicas de desbloqueo (oculto)
│   │   │   ├── auditoria/  # Panel de auditoría de archivos huérfanos de almacenamiento
│   │   │   └── layout.tsx  # Layout administrativo
│   │   ├── perfil/         # Vista del perfil de usuario
│   │   └── layout.tsx      # Configuración del proveedor de idiomas y temas
│   ├── api/                # Endpoints de backend (API Routes de Next.js)
│   │   ├── admin/          # Rutas API de administración (protegidas)
│   │   │   ├── database/   # API SQL, exportación de tablas DDL/DML, y scripts
│   │   │   ├── external-products/ # CRUD de productos externos
│   │   │   ├── keys/       # Generar, listar y revocar llaves dinámicas
│   │   │   ├── validate-key/ # Validar llaves dinámicas de desbloqueo
│   │   │   ├── check-master-password/ # Comprobar presencia de clave maestra
│   │   │   └── verify-master-password/ # Verificar clave maestra de llaves
│   │   ├── appointments/   # Manejo de citas públicas
│   │   ├── coupons/        # Validación y aplicación de cupones (con control de uso por usuario)
│   │   ├── favorites/      # GET/POST/DELETE favoritos del usuario autenticado
│   │   ├── notifications/  # Consulta y estado de alertas de usuario
│   │   ├── orders/         # Creación y consulta de pedidos (con tracking de cupones)
│   │   └── payment-settings/ # Configuración pública de métodos de pago
│   ├── auth/               # Endpoint callback para Google OAuth
│   ├── globals.css         # Configuración del sistema de diseño y temas
│   ├── robots.ts           # Configuración dinámica para indexación de buscadores
│   └── sitemap.ts          # Generador de sitemap dinámico para productos y paquetes
├── components/             # Componentes UI reutilizables
│   ├── admin/              # Componentes especializados para CRUD y tablas del admin
│   │   ├── FormField.tsx   # Campo de formulario reutilizable (usa PasswordInput para type="password")
│   │   └── ProductExportCard.tsx # Tarjeta de exportación promocional con QR (servicios)
│   ├── AuthModal.tsx       # Modal de inicio de sesión / registro (con verificación de email)
│   ├── BundleCard.tsx      # Tarjeta reutilizable de paquetes promocionales
│   ├── BundleExportCard.tsx # Tarjeta de exportación promocional con QR (paquetes)
│   ├── CartOffcanvas.tsx   # Panel lateral deslizante del carrito de compras
│   ├── CouponCard.tsx      # Tarjeta pública de cupón (completamente bilingüe via next-intl)
│   ├── ExternalProductCard.tsx # Tarjeta de producto externo (con botón de compra + confirmación + favoritos)
│   ├── ExternalProductDetailClient.tsx # Detalle de producto externo (con confirmación de compra)
│   ├── ExternalProductError.tsx # Estado de error para productos externos
│   ├── ExternalProductExportCard.tsx # Tarjeta de exportación promocional con QR (productos externos)
│   ├── ExternalProductNotFound.tsx # Estado 404 para productos externos
│   ├── Footer.tsx          # Footer global minimalista (copyright, términos, privacidad, contacto)
│   ├── PasswordInput.tsx   # Input de contraseña reutilizable con botón ojo (mostrar/ocultar)
│   ├── PasswordStrength.tsx # Indicador visual interactivo de fortaleza de contraseña
│   ├── PortraitGuard.tsx   # Bloqueador de orientación para pantallas móviles
│   ├── ServiceCard.tsx     # Tarjeta reutilizable de servicios (antes ProductCard)
│   ├── ServiceDetailClient.tsx # Detalle de servicio con selección de variante y add-to-cart
│   ├── ServiceError.tsx    # Estado de error para servicios
│   └── ServiceNotFound.tsx # Estado 404 para servicios
├── context/                # Proveedores de contexto de React (React Context API)
│   ├── AuthContext.tsx     # Estado de sesión de Supabase y roles de usuario
│   ├── ThemeContext.tsx    # Estado y cookies del tema (claro/oscuro)
│   └── ToastContext.tsx    # Sistema de notificaciones emergentes (Toasts)
├── hooks/                  # Hooks personalizados de React
│   └── useFavorites.ts    # Hook para gestionar favoritos del usuario autenticado
├── i18n/                   # Configuración interna del traductor (next-intl)
├── messages/                # Traducciones divididas por namespace (ver sección 9)
├── lib/                    # Utilidades comunes y clientes de terceros
│   ├── supabase/           # Instancias de Supabase (Client, Server, Service)
│   ├── api-auth.ts         # Helpers de validación de administrador en API
│   ├── rate-limit.ts       # Limitador de peticiones en memoria para la API
│   └── notifications.ts    # Generación de tickets de WhatsApp e emails
├── store/                  # Estado centralizado con Zustand
│   └── cartStore.ts        # Manejo de productos en carrito y cupones
└── proxy.ts                # Middleware de Next.js para i18n y RLS
```

---

## 🗄️ 4. Esquema de Base de Datos (Supabase)

El esquema relacional de la base de datos se describe en [schema.sql](file:///g:/Proyectos/web-technofix-solutions/supabase/schema.sql). La base de datos cuenta con seguridad **Row Level Security (RLS)** activada por defecto en todas las tablas transaccionales.

```mermaid
erDiagram
    users ||--o| profiles : "has profile"
    profiles ||--o{ orders : "places"
    profiles ||--o{ favorites : "saves"
    categories ||--o{ products : "categorizes (legacy FK)"
    categories ||--o{ product_categories : "tagged in"
    products ||--o{ product_categories : "belongs to"
    categories ||--o{ bundle_categories : "tagged in"
    bundles ||--o{ bundle_categories : "belongs to"
    products ||--o{ bundle_items : "contained in"
    bundles ||--o{ bundle_items : "groups"
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "referenced in"
    coupons ||--o{ orders : "applies to"
    users ||--o{ notification_reads : "reads"
    notifications ||--o{ notification_reads : "tracked in"
```

### Detalle de Tablas

#### 1. `profiles`
Almacena la información de perfil asociada a los usuarios de Supabase Auth.
* `id` (UUID, PK): Referencia a `auth.users(id)`.
* `full_name` (TEXT): Nombre completo (si está vacío, el sistema asigna el valor localizado "Usuario" en español o "User" en inglés).
* `avatar_url` (TEXT): Enlace a la imagen de perfil.
* `phone` (TEXT): Teléfono de contacto.
* `role` (TEXT): Rol de usuario (`customer` o `admin`).
* **RLS:** El usuario puede leer y modificar únicamente su propio perfil (`auth.uid() = id`).
* **Trigger automático:** La función `handle_new_user()` inserta un perfil en esta tabla inmediatamente después de que un usuario se registra a través de Supabase Auth.
* **Control de Modificación de Roles (Trigger SQL):** El disparador `trigger_preserve_role` y la función `preserve_role_on_update()` previenen que un usuario cambie su propio rol desde la API del cliente (`auth.uid() = NEW.id`), pero permiten que un administrador actualice el rol de forma externa mediante consultas directas en la base de datos o en la consola de Supabase.
* **Control de Duplicados (Índices & RPC)**:
  - **Índice Único**: `unique_profile_phone_idx` evita de forma absoluta números de teléfono duplicados en perfiles distintos, permitiendo valores nulos o vacíos sin causar conflictos.
  - **Validación Previa (RPC)**: La función segura `check_user_exists(p_email TEXT, p_phone TEXT)` permite verificar de manera remota y segura si un correo electrónico o teléfono ya existen registrados en el sistema antes de iniciar flujos de registro o actualización de perfiles.

#### Índices de Optimización (Supabase Free tier)
Para optimizar el rendimiento y evitar escaneos de tabla completos (full table scans) que consumen CPU excesiva en la capa gratuita de Supabase, se crearon los siguientes índices de llave foránea:
* `idx_orders_user_id` sobre `public.orders(user_id)`
* `idx_order_items_order_id` sobre `public.order_items(order_id)`
* `idx_order_items_product_id` sobre `public.order_items(product_id)`
* `idx_bundle_items_bundle_id` sobre `public.bundle_items(bundle_id)`
* `idx_bundle_items_product_id` sobre `public.bundle_items(product_id)`

---

#### 2. `categories`
Categorías de productos disponibles.
* `id` (SERIAL, PK): Identificador único.
* `slug` (TEXT, UNIQUE): URL amigable de la categoría.
* `name_es` / `name_en` (TEXT): Traducción del nombre.
* **RLS:** Lectura pública habilitada (`true`).

#### 3. `products`
Catálogo de productos de tecnología.
* `id` (SERIAL, PK).
* `slug` (TEXT, UNIQUE).
* `name_es` / `name_en` (TEXT).
* `description_es` / `description_en` (TEXT).
* `price` (NUMERIC): Precio base de venta (aplica cuando no se selecciona variante).
* `original_price` (NUMERIC): Precio anterior (tachado para ofertas).
* `stock` (INTEGER): Unidades disponibles.
* `image_url` (TEXT): Enlace público de la imagen del producto.
* `category_id` (INTEGER, FK): Referencia directa a `categories(id)`. **Campo legacy de compatibilidad**: almacena la primera categoría asignada como fallback. La relación principal de categorías se gestiona a través de la tabla puente `product_categories`.
* `active` (BOOLEAN): Estado de visibilidad (soft-delete).
* `has_variations` (BOOLEAN): Indica si el producto tiene variaciones de precio habilitadas. Cuando es `true`, el botón "Añadir al carrito" del catálogo redirige al detalle del producto para que el usuario seleccione una variante.
* `variations` (JSONB): Array de objetos con la estructura `{ id, name_es, name_en, price_modifier }`. El campo `price_modifier` representa el **precio absoluto** de la variante (no un incremento sobre el precio base). Ejemplo: `[{"id": "abc123", "name_es": "5 GB", "name_en": "5 GB", "price_modifier": 299.00}]`.
* `tag_shipping_es` / `tag_shipping_en` (TEXT): Etiqueta personalizada de envío mostrada en el detalle del producto. Si está vacía, se usa el valor por defecto del diccionario de traducción.
* `tag_warranty_es` / `tag_warranty_en` (TEXT): Etiqueta personalizada de garantía con fallback al valor estándar.
* `tag_return_es` / `tag_return_en` (TEXT): Etiqueta personalizada de devolución con fallback al valor estándar.
* **RLS:** Lectura abierta a todo el público siempre que `active = true`.
* **⚠️ PostgREST Disambiguation:** Dado que existen dos relaciones entre `products` y `categories` (FK directo `category_id` y tabla puente `product_categories`), las consultas Supabase que embeben `categories` directamente deben especificar la FK explícita: `.select("*, categories!category_id(...)")`. Las consultas que usan la tabla puente no requieren desambiguación: `.select("*, product_categories(category_id, categories(...))").

#### 3b. `product_categories`
Tabla puente para la relación muchos-a-muchos entre productos y categorías.
* `product_id` (INTEGER, PK, FK): Referencia a `products(id)` con eliminación en cascada.
* `category_id` (INTEGER, PK, FK): Referencia a `categories(id)` con eliminación en cascada.
* **RLS:** Lectura pública habilitada. Escritura restringida a administradores.

#### 4. `coupons`
Cupones de descuento aplicables a compras.
* `id` (SERIAL, PK).
* `code` (TEXT, UNIQUE): Código en mayúsculas (ej: `CYBERFIX`).
* `discount_type` (TEXT): Tipo de descuento (`percentage` o `fixed`).
* `discount_value` (NUMERIC): Porcentaje o monto fijo de descuento.
* `min_order_amount` (NUMERIC): Compra mínima requerida.
* `usage_limit` / `used_count` (INTEGER): Límites de uso global.
* `max_uses_per_user` (INTEGER, DEFAULT 1): Límite máximo de usos del cupón por cada usuario individual. Se valida contra la tabla `coupon_usages`.
* `user_id` (UUID, FK, Opcional): Cupón asignado exclusivamente a un usuario (exclusivity filter).
* `active` (BOOLEAN): Estado del cupón.
* **RLS:** Lectura pública para cupones activos cuya fecha de expiración no haya pasado.
* **i18n:** Todos los textos de la UI de cupones (tarjetas públicas, tabla admin, formularios, contadores de usos globales y personales, etiquetas de exclusividad) se gestionan íntegramente a través del namespace `"coupon"` y `"admin.coupons"` en los archivos `messages/es.json` y `messages/en.json`.

#### 4b. `coupon_usages`
Registro de uso de cupones por usuario para controlar límites individuales.
* `id` (UUID, PK): Identificador único generado automáticamente.
* `coupon_id` (INTEGER, FK): Referencia a `coupons(id)`.
* `user_id` (UUID, FK): Referencia a `auth.users(id)` — usuario que utilizó el cupón.
* `order_id` (INTEGER, FK): Referencia a `orders(id)` — orden donde se aplicó.
* `used_at` (TIMESTAMPTZ): Fecha y hora del uso.
* **RLS:** Cada usuario autenticado solo puede leer sus propios registros (`auth.uid() = user_id`). La inserción se realiza desde el Service Client al crear la orden.

#### 5. `bundles`
Paquetes promocionales compuestos por varios productos con descuento acumulado.
* `id` (SERIAL, PK).
* `name_es` / `name_en` (TEXT).
* `slug` (TEXT, UNIQUE).
* `price` (NUMERIC): Precio del paquete completo.
* `original_price` (NUMERIC): Sumatoria de precios individuales sin oferta.
* `image_url` (TEXT).
* `active` (BOOLEAN).
* `tag_label_1_es` / `tag_label_1_en` (TEXT): Primera etiqueta personalizada del detalle del paquete (fallback: "Mejor Precio" / "Best Price").
* `tag_label_2_es` / `tag_label_2_en` (TEXT): Segunda etiqueta personalizada (fallback: "Calidad Premium" / "Premium Quality").
* `tag_label_3_es` / `tag_label_3_en` (TEXT): Tercera etiqueta personalizada (fallback: "Combo Exclusivo" / "Exclusive Combo").
* **RLS:** Lectura pública para paquetes activos.

#### 5b. `bundle_categories`
Tabla puente para la relación muchos-a-muchos entre paquetes y categorías.
* `bundle_id` (INTEGER, PK, FK): Referencia a `bundles(id)` con eliminación en cascada.
* `category_id` (INTEGER, PK, FK): Referencia a `categories(id)` con eliminación en cascada.
* **RLS:** Lectura pública habilitada. Escritura restringida a administradores.

#### 6. `bundle_items`
Relación de productos contenidos dentro de cada paquete.
* `id` (SERIAL, PK).
* `bundle_id` (INTEGER, FK): Referencia a `bundles(id)` con eliminación en cascada.
* `product_id` (INTEGER, FK): Referencia a `products(id)`.
* `quantity` (INTEGER): Unidades del producto incluidas en el paquete.

#### 7. `orders`
Pedidos realizados por los usuarios.
* `id` (SERIAL, PK).
* `user_id` (UUID, FK): Referencia a `profiles(id)`.
* `status` (TEXT): Estado del pedido (`pending`, `processing`, `shipped`, `delivered`, `cancelled`).
* `total` (NUMERIC): Monto total de cobro.
* `coupon_id` (INTEGER, FK): Cupón aplicado en el pedido.
* `shipping_address` (JSONB): Datos de envío (nombre, dirección, teléfono).
* `appointment_slot_id` (INTEGER): ID del slot de cita reservado.
* `appointment_date` (DATE) / `appointment_time` (TEXT): Información de fecha y hora de cita.
* `payment_method` (TEXT): Método de pago (`transfer` o `cash`).
* **RLS:** El usuario autenticado solo puede leer sus propias órdenes (`auth.uid() = user_id`).

#### 8. `order_items`
Detalle de artículos comprados en una orden.
* `id` (SERIAL, PK).
* `order_id` (INTEGER, FK): Referencia a `orders(id)` con eliminación en cascada.
* `product_id` (INTEGER, FK).
* `quantity` (INTEGER).
* `price_at_time` (NUMERIC): Precio histórico del producto al momento de comprar.
* `selected_variation` (JSONB, Nullable): Copia del objeto de variación seleccionada al momento de la compra (`{ id, name_es, name_en, price_modifier }`). Preserva la integridad histórica del precio incluso si la variante del producto es modificada o eliminada posteriormente. Es `NULL` cuando el producto se compró al precio base estándar.
* **RLS:** Lectura permitida si la orden asociada pertenece al usuario autenticado.

#### 9. `appointment_slots`
Disponibilidad de horarios para programar citas de soporte técnico o entregas.
* `id` (SERIAL, PK).
* `date` (DATE): Fecha del slot.
* `start_time` / `end_time` (TIME): Horario de inicio y fin.
* `is_active` (BOOLEAN): Estado del slot.
* `source` (TEXT): Fuente de creación (`manual` o `automatic`).
* **RLS:** Lectura pública para slots activos.

#### 10. `notifications`
Alertas generadas por el sistema.
* `id` (SERIAL, PK).
* `user_id` (UUID, FK, Opcional): Usuario de destino. Si es NULL, la notificación es global.
* `type` (TEXT): Tipo de notificación (`general`, `order`, `promotion`).
* `title_es` / `title_en` / `body_es` / `body_en` (TEXT): Textos localizados.
* `link` (TEXT): Enlace de redirección.
* **RLS:** Lectura permitida solo si la notificación es para el usuario autenticado o es global.

#### 11. `notification_reads`
Registro de lectura de notificaciones por usuario.
* `user_id` (UUID, PK): Referencia a `profiles(id)`.
* `notification_id` (INTEGER, PK): Referencia a `notifications(id)`.
* `read_at` (TIMESTAMPTZ).
* **RLS:** Inserción y lectura permitida solo para el usuario propietario.

#### 12. `external_products`
Productos que enlazan a tiendas externas (Amazon, Mercado Libre, etc.) — NO son servicios de TechnoFix.
* `id` (SERIAL, PK).
* `name_es` / `name_en` (TEXT).
* `slug` (TEXT, UNIQUE).
* `description_es` / `description_en` (TEXT).
* `price` (NUMERIC): Precio mostrado en la plataforma.
* `original_price` (NUMERIC, Nullable): Precio anterior para mostrar descuento.
* `image_url` (TEXT): URL pública de la imagen.
* `external_url` (TEXT): Enlace a la tienda externa (ej: link de afiliado meli.la). Usado por el botón "Comprar" para preservar comisión de afiliado.
* `sync_url` (TEXT, Nullable): URL real del producto en la tienda externa (ej: `https://www.mercadolibre.com.mx/p/MLM...`). Se usa exclusivamente para sincronizar precios mediante web scraping. No afecta el link de afiliado.
* `store_name` (TEXT): Nombre de la tienda externa (ej: "mercadolibre", "amazon", "other").
* `store_product_id` (TEXT): ID del producto en la tienda externa (ej: `MLM51382855`). Se extrae automáticamente de `sync_url` o `external_url`.
* `last_synced_at` (TIMESTAMPTZ): Última sincronización de precio exitosa.
* `sync_enabled` (BOOLEAN, DEFAULT true): Habilita/deshabilita la sincronización automática.
* `active` (BOOLEAN): Estado de visibilidad (soft-delete).
* **RLS:** Lectura pública para productos activos. Escritura restringida a administradores.

#### 13. `favorites`
Registro de productos externos marcados como favoritos por usuarios autenticados.
* `id` (SERIAL, PK).
* `user_id` (UUID, FK): Referencia a `profiles(id)`.
* `external_product_id` (INTEGER, FK): Referencia a `external_products(id)` con eliminación en cascada.
* `created_at` (TIMESTAMPTZ): Fecha de marcado como favorito.
* **Unique Constraint:** `(user_id, external_product_id)` — un usuario no puede marcar el mismo producto dos veces.
* **RLS:** Cada usuario autenticado puede leer/insertar/eliminar únicamente sus propios favoritos (`auth.uid() = user_id`).

#### 14. `admin_keys`
Almacena las llaves dinámicas generadas temporalmente para desbloquear el panel de bases de datos.
* `id` (SERIAL, PK).
* `key_hash` (TEXT, UNIQUE): Hash SHA-256 de la llave en texto plano.
* `key_value` (TEXT, Nullable): Texto plano de la llave (para revelado en UI). `NULL` para llaves creadas antes de la migración `00003`.
* `expires_at` (TIMESTAMPTZ): Marca de tiempo de expiración.
* `is_active` (BOOLEAN): Estado de activación de la clave.
* **RLS:** Acceso reservado únicamente a administradores a través del Service Client en backend.

---

### Migraciones SQL

Las migraciones se almacenan en `supabase/migrations/` con nomenclatura secuencial (`00001_descripcion.sql`, `00002_descripcion.sql`, etc.). Se aplican mediante la **Supabase Management API** usando el token de acceso personal (`sbp_*`). Los scripts son idempotentes cuando es posible (usan `DROP POLICY IF EXISTS`, `IF NOT EXISTS`).

| Migración | Descripción |
|:---|---:|
| `00001_initial.sql` | Esquema inicial: tablas `profiles`, `categories`, `products`, `product_categories`, `bundles`, `bundle_items`, `bundle_categories`, `coupons`, `coupon_usages`, `orders`, `order_items`, `appointment_slots`, `notifications`, `notification_reads`, `admin_keys`, `payment_settings` + RLS + triggers + índices |
| `00002_external_products_and_favorites.sql` | Nuevas tablas `external_products` y `favorites` con RLS |
| `00003_admin_keys_value.sql` | Columna `key_value TEXT` en `admin_keys` para almacenar texto plano de llaves |
| `00004_external_products_price_sync.sql` | Columnas `store_name`, `store_product_id`, `last_synced_at`, `sync_enabled` en `external_products` para sincronización de precios ML |
| `00005_external_products_sync_url.sql` | Columna `sync_url TEXT` en `external_products` para separar URL de afiliado de URL de sincronización |

---

## 📡 5. Catálogo de Endpoints de la API

Las API de Next.js interactúan con Supabase mediante el rol de cliente correspondiente. A continuación, se detallan los endpoints definidos en el directorio `src/app/api/`:

### Endpoints Públicos / Clientes

#### `GET /api/payment-settings`
Obtiene la configuración de métodos de pago disponibles sin requerir autenticación.
* **Comportamiento:** Retorna los métodos de pago configurados (transferencia, efectivo) y el porcentaje de prepago requerido.
* **Response:**
  ```json
  {
    "methods": ["transfer", "cash"],
    "prepayment_percent": 50
  }
  ```

#### `POST /api/coupons/validate`
Valida si un cupón de descuento es aplicable al carrito actual.
* **Body:**
  ```json
  {
    "code": "CYBER20",
    "cartTotal": 150.00
  }
  ```
* **Comportamiento:**
  1. Verifica la existencia del cupón (en mayúsculas) y que esté activo.
  2. Valida la fecha de vigencia (`valid_until`) y límites de uso global (`usage_limit`).
  3. Verifica si el monto mínimo de compra (`min_order_amount`) se cumple.
  4. Valida si el cupón está asignado a un usuario específico (`user_id`).
  5. **Nuevo:** Consulta `coupon_usages` para verificar que el usuario no haya excedido `max_uses_per_user`.
* **Response (Válido):**
  ```json
  {
    "valid": true,
    "discount": 30.00,
    "discountType": "percentage",
    "couponId": 12
  }
  ```

#### `GET /api/appointments/occupied`
Obtiene los slots de cita ocupados para una fecha específica para bloquearlos en el selector visual.
* **Query Params:** `?date=2026-05-25`
* **Response:**
  ```json
  [2, 5, 8] // IDs de appointment_slots ya reservados y no cancelados
  ```

#### `POST /api/orders`
Crea un nuevo pedido de compra en el sistema. Requiere sesión de usuario iniciada.
* **Headers:** Requiere cookie de sesión válida.
* **Body:**
  ```json
  {
    "items": [
      { "product_id": 1, "quantity": 2, "price": 45.00 }
    ],
    "total": 90.00,
    "coupon_id": null,
    "shipping_address": {
      "fullName": "Kusanagi Motoko",
      "phone": "555-0199",
      "address": "Neo Tokyo Sector 9"
    },
    "appointment_slot_id": 3,
    "appointment_date": "2026-05-28",
    "appointment_time": "10:00 - 11:00",
    "payment_method": "transfer"
  }
  ```
* **Comportamiento:**
  1. Valida los datos y la sesión mediante `supabase.auth.getUser()`.
  2. Inserta el registro en la tabla `orders` usando el cliente administrativo (`service_role`) para omitir restricciones RLS durante la creación del flujo de venta.
  3. Inserta los correspondientes items en la tabla `order_items`. En caso de fallo en este punto, realiza un rollback eliminando la orden creada para evitar inconsistencias.
  4. Si existe `coupon_id`, incrementa el campo `used_count` en la tabla `coupons`.
  5. **Nuevo:** Inserta un registro en `coupon_usages` vinculando el cupón, usuario y orden para el tracking de uso individual.
* **Response:** `201 Created` con el objeto del pedido insertado.

#### `GET /api/notifications`
Obtiene las notificaciones pendientes de leer del usuario actual.
* **Response:** Lista con las notificaciones no leídas correspondientes al usuario actual o notificaciones generales.

#### `GET /api/coupons/usages`
Obtiene el historial de uso de cupones del usuario autenticado.
* **Response:** Lista de usos con datos del cupón (`code`, `discount_type`, `discount_value`) y orden (`id`, `status`, `total`).

#### `PATCH /api/notifications`
Marca una notificación específica o todas las notificaciones como leídas.
* **Body:** `{ "id": 5 }` (si se omite `id`, se marcan todas como leídas).

#### `GET | POST | DELETE /api/favorites`
Gestiona los favoritos de productos externos del usuario autenticado.
* **GET:** Lista los IDs de `external_products` favoritos del usuario actual.
* **POST:** Marca un producto externo como favorito. **Body:** `{ "external_product_id": 1 }`
* **DELETE:** Elimina un favorito. **Query Params:** `?external_product_id=1`
* **Seguridad:** Requiere sesión activa. RLS garantiza que cada usuario solo accede a sus propios favoritos.

#### `POST /api/profile/upload-avatar`
Procesa y sube la imagen de avatar del usuario autenticado actual.
* **Headers:** Requiere cookie de sesión activa.
* **Body:** `FormData` conteniendo el archivo bajo la clave `file`.
* **Comportamiento:**
  1. Valida la sesión del usuario mediante el Server Client (`createClient`).
  2. Genera un nombre de archivo único bajo la carpeta del ID del usuario (`user.id/uuid.webp`) para mayor orden y aislamiento.
  3. Sube la imagen usando el Service Client (`createServiceClient`) al bucket público `avatars` para eludir restricciones de permisos de RLS de Storage y automatizar la creación del bucket en caso de no existir.
* **Response:**
  ```json
  { "url": "https://xxxxx.supabase.co/storage/v1/object/public/avatars/userId/uuid.webp" }
  ```

---

### Endpoints de Administración (`/api/admin/`)
*Todos los endpoints bajo este directorio están protegidos por middleware y por el helper `verifyAdminAccess` (requieren sesión y rol `admin`). Cuentan con un limitador de frecuencia (`rate-limit.ts`) de hasta 20 o 30 peticiones por minuto.*

#### `GET /api/admin/dashboard`
Obtiene contadores consolidados para las métricas del panel.
* **Response:**
  ```json
  {
    "products": 45,
    "coupons": 5,
    "orders": 120,
    "users": 350,
    "bundles": 8,
    "appointments": 14 // Citas en el mes actual
  }
  ```

#### `GET | POST | PUT | DELETE /api/admin/products`
Administra el inventario de productos.
* **GET:** Devuelve la lista completa de productos incluyendo las categorías asociadas a través de la tabla puente `product_categories`.
* **POST:** Inserta un nuevo producto. Acepta un array `category_ids` en el body para sincronizar categorías en la tabla puente `product_categories` y almacena la primera categoría como `category_id` de compatibilidad.
* **PUT:** Modifica un producto existente. Resincroniza las categorías eliminando las anteriores e insertando las nuevas.
* **DELETE:** Desactiva un producto marcándolo como `active = false` (soft-delete).

#### `GET | POST | PUT | DELETE /api/admin/external-products`
Administra productos externos (enlaces a tiendas como Amazon, Mercado Libre, etc.).
* **GET:** Devuelve todos los productos externos.
* **POST:** Crea un nuevo producto externo con campos bilingües (`name_es`/`name_en`), precio, `external_url`, `store_name` y `category_id`. También acepta `sync_url` para separar la URL de sincronización de la URL de afiliado.
* **PUT:** Actualiza un producto externo existente por `id`.
* **DELETE:** Desactiva un producto (`active = false`, soft-delete).

#### `PUT /api/admin/external-products/sync`
Sincroniza el precio de un producto externo de Mercado Libre mediante web scraping.
* **Body:** `{ "id": 1 }`
* **Comportamiento:**
  1. Extrae el ID del producto ML de `store_product_id` o lo resuelve desde `sync_url`/`external_url`.
  2. Obtiene la página pública del producto y extrae precio, descuento y título mediante JSON-LD y regex.
  3. Actualiza `price`, `original_price` y `last_synced_at` en la base de datos.
* **Response:**
  ```json
  { "success": true, "product": { ... }, "oldPrice": 100, "newPrice": 85 }
  ```

#### `GET | POST | PUT | DELETE /api/admin/coupons`
Administra cupones de descuento.
* **GET:** Lista todos los cupones.
* **POST:** Crea un nuevo cupón.
* **PUT:** Actualiza un cupón existente.
* **DELETE:** Desactiva un cupón (`active = false`, soft-delete).

#### `GET | DELETE /api/admin/coupons/usages`
Administra los usos de cupones para reactivación por usuario.
* **GET:** Obtiene usos de un cupón específico con datos del usuario. Query: `?coupon_id=X`
* **DELETE:** Elimina un uso y recalcula `used_count`. Body: `{ usage_id }` o `{ user_id, coupon_id }`.

#### `POST /api/cron/sync-prices`
Endpoint para sincronización automática masiva vía cron-job.org.
* **Headers:** `Authorization: Bearer {CRON_SECRET}`
* **Query Params:** `?product_id=N` (opcional, sincroniza un producto específico).
* **Rate Limit:** 10 solicitudes por minuto.
* **Comportamiento:** Sincroniza todos los productos externos con `sync_enabled = true` y `store_name = "mercadolibre"`.

#### `GET | POST /api/ml-callback`
Endpoint OAuth2 de Mercado Libre para obtener el `refresh_token`.
* **GET (sin `code`):** Muestra la página de autorización con flujo PKCE.
* **GET (con `code`):** Intercambia el código por tokens y muestra el `refresh_token`.
* **GET (con `error`):** Muestra el error de autorización de ML.

#### `GET | POST | PUT | DELETE /api/admin/appointments`
Manejo de la agenda de citas.
* **GET:** Consulta los slots filtrados por mes/año o rango de fechas.
* **POST:** Inserta slots de citas de forma masiva para un conjunto de fechas.
* **PUT:** Actualiza el estado activo (`is_active`) de un slot.
* **DELETE:** Elimina permanentemente un slot de la agenda.

#### `POST /api/admin/upload-image`
Procesa y sube imágenes de productos a Supabase Storage.
* **Body:** `FormData` conteniendo el archivo bajo la clave `file`.
* **Seguridad:** Validación estricta de tipo MIME (solo `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `image/avif`) y límite de tamaño (5 MB).
* **Comportamiento:**
  1. Extrae el archivo y genera un nombre aleatorio UUID para prevenir colisiones.
  2. Crea el bucket público `product-images` si no existe.
  3. Convierte el archivo a un buffer e invoca `.upload()`.
  4. Obtiene y retorna el enlace público absoluto a través de `getPublicUrl()`.
* **Response:**
  ```json
  { "url": "https://xxxxx.supabase.co/storage/v1/object/public/product-images/uuid.jpg" }
  ```

#### `GET | DELETE /api/admin/storage-audit`
Audita los archivos almacenados en los buckets públicos de Supabase Storage.
* **GET:** Escanea los buckets `product-images` (listado plano) y `avatars` (listado recursivo por subdirectorios de usuario). Compara las URLs contra `products.image_url`, `bundles.image_url`, `external_products.image_url` y `profiles.avatar_url` para marcar archivos como "usados" u "huérfanos".
* **DELETE:** Elimina archivos seleccionados. Acepta `{ fileNames: [...], bucket: "product-images|avatars" }` para especificar el bucket destino.
* **Seguridad:** Validación MIME y tamaño en upload-image (solo imágenes, máx 5 MB). El frontend agrupa las eliminaciones por bucket automáticamente.

#### `POST /api/admin/database`
Ejecuta una consulta SQL relacional de solo lectura en Supabase a través del procedimiento `execute_sql`.
* **Seguridad:** Permite exclusivamente consultas `SELECT`, `SHOW`, `DESCRIBE` y `EXPLAIN`. Rechaza queries multi-statement (con `;`) o que accedan a esquemas sensibles (`auth.`, `pg_`, `storage.`).
* **Body:** `{ "query": "SELECT * FROM public.products" }`
* **Response:** `{ "result": [...] }`
* **Requisito:** La función `execute_sql` debe estar instalada en la BD (ver `supabase/seed-functions.sql`). Si no existe, el endpoint devuelve el SQL necesario en `installSQL` para copiar y ejecutar.

#### `GET /api/admin/database/tables`
Obtiene los metadatos de las tablas públicas del sistema (columnas, tipos, nulos y orden).
* **Estrategia (3 niveles):**
  1. Intenta la vista `public.table_columns` (acceso directo vía PostgREST, sin RPC).
  2. Fallback a RPC `get_tables_info`.
  3. Fallback final a lista hardcodeada de tablas conocidas.
* **Response:** `{ "name": "products", "columns": [...] }`

#### `POST /api/admin/database/readonly-queries`
Ejecuta queries predefinidas de solo lectura usando el cliente Supabase JS directamente (sin necesidad de funciones RPC).
* **Body:** `{ "key": "counts" }`
* **Keys disponibles:**
  | Key | Descripción |
  |---|---|
  | `counts` | Conteo de registros por tabla |
  | `recentOrders` | Últimas 20 órdenes |
  | `topProducts` | Productos más vendidos |
  | `usersWithOrders` | Usuarios con órdenes (gasto total) |
  | `activeCoupons` | Cupones activos |
  | `recentNotifications` | Últimas 30 notificaciones |
  | `appointmentSlots` | Slots de citas |
  | `externalProducts` | Productos externos |
  | `topUsersByCoupons` | Top usuarios por uso de cupones |
* **Response:** `{ "result": [...] }`

#### `POST /api/admin/database/export`
Exporta los datos (DML) o estructura (DDL) de las tablas seleccionadas en scripts de texto SQL.
* **Seguridad:** Sanitización estricta de nombres de tabla mediante la regex `/^[a-zA-Z0-9_]+$/` para evitar inyección SQL.

#### `GET | POST | PUT | DELETE /api/admin/notifications`
Administra las notificaciones del sistema (CRUD completo).
* **GET:** Lista todas las notificaciones ordenadas por fecha descendente.
* **POST:** Crea una nueva notificación (global o personal). Body: `{ title, message, link?, user_id?, type? }`.
* **PUT:** Edita una notificación existente. Body: `{ id, title?, message?, link?, type?, active? }`.
* **DELETE:** Desactiva una notificación (`active = false`, soft-delete) a menos que se envíe `{ hard: true }`.

#### `GET | POST /api/admin/database/admin-scripts`
Genera scripts de administración para base de datos (limpiar tablas, seeders de prueba, resetear IDs, queries de solo lectura).

**Acciones disponibles:**
| Acción | Descripción |
|---|---|
| `truncate-all` | Vacía todas las tablas con RESTART IDENTITY CASCADE |
| `truncate-selected` | Vacía tablas seleccionadas |
| `reset-ids` | Genera `SELECT setval()` para resetear secuencias de IDs |
| `seed-users` | Script plantilla para crear usuarios de prueba |
| `seed-data` | Datos de prueba (categorías, productos, cupones, bundles) |
| `truncate-and-seed` | Combinación de truncate-all + seed-data |
| `readonly-query` | Query predefinida de solo lectura (pasar `tables` como key) |

**GET:** Devuelve la lista de queries de solo lectura disponibles y las tablas con secuencias.

#### `POST /api/admin/database/table-data`
Navegador de datos de tablas para el panel de BD.
* **Body:** `{ table, search?, column?, limit?, offset? }`
* **Response:** `{ data: [...], total: number, offset, limit }`
* **Seguridad:** Solo permite consultar tablas en una whitelist predefinida.

#### `GET | POST | DELETE /api/admin/keys`
Administra las claves dinámicas de desbloqueo para el panel de base de datos.
* **GET:** Lista llaves activas, su expiración y su `key_value` (texto plano, `null` para claves legacy pre-migración `00003`).
* **POST:** Crea una nueva llave aleatoria (UUID), almacena tanto el hash SHA-256 como el texto plano en `key_value`, y define su expiración. Retorna la llave raw una única vez.
* **DELETE:** Revoca una llave marcándola como inactiva.

#### `POST /api/admin/validate-key`
Valida la llave dinámica ingresada por el administrador contra el hash SHA-256 de las llaves activas en la BD.

#### `GET /api/admin/check-master-password`
Indica si la variable de entorno `MASTER_ADMIN_PASSWORD` se encuentra configurada en el servidor.

#### `POST /api/admin/verify-master-password`
Compara la contraseña ingresada por el administrador contra `MASTER_ADMIN_PASSWORD` (sin guardar logs del string en claro). Protegido con rate limiting (5 intentos/min por IP) y comparación timing-safe (`crypto.timingSafeEqual`).

#### `PATCH /api/admin/users`
Actualiza la contraseña de un usuario desde el panel de administración.
* **Body:** `{ "id": "uuid-del-usuario", "password": "nueva-contraseña" }`
* **Validación:** Contraseña mínimo 8 caracteres.
* **Comportamiento:** Usa `supabase.auth.admin.updateUserById(id, { password })` con el service client para bypass de RLS.
* **Response:** `{ "success": true }`
* **Seguridad:** Requiere rol admin verificado mediante `verifyAdminAccess()`.

---

## 🔒 6. Seguridad & Control de Acceso

La seguridad de TechnoFix se divide en capas para salvaguardar los datos en el cliente, la API y la base de datos:

### 1. Middleware Unificado (`src/proxy.ts`)
El middleware intercepta cada petición antes de renderizar la página o ejecutar redirecciones de traducción:
1. Valida si la ruta solicitada coincide con un listado de rutas protegidas (`/perfil`, `/checkout`, `/admin`).
2. Si el usuario no tiene sesión activa, lo redirige al formulario de `/login` adjuntando la ruta original en el parámetro query `?redirect=...`.
3. Si el usuario intenta entrar a `/admin` o derivados, verifica en la tabla `profiles` si el rol es igual a `"admin"`. Si no lo es, se redirige a la raíz `/` de forma silenciosa.

### 2. Validación en API (`src/lib/api-auth.ts`)
Para evitar que clientes maliciosos consulten directamente las API Routes simulando cabeceras, los endpoints sensibles ejecutan la función `verifyAdminAccess(request)`. 
Esta función extrae las cookies seguras de la petición y realiza la llamada `supabase.auth.getUser()`. Si el token del lado del servidor es válido, se lee el perfil del usuario para validar el rol administrativo.

### 3. Clientes de Supabase y Control de RLS
Contamos con tres clientes de conexión diferenciados bajo `src/lib/supabase/`:

* **`client.ts` (Browser Client):** Utilizado únicamente en componentes de React ejecutados en el cliente (`"use client"`). Se conecta con las credenciales públicas y respeta las políticas RLS.
* **`server.ts` (Server Client):** Ejecutado en Server Components y Server Actions de Next.js. Lee y escribe cookies de sesión automáticamente para autorizar llamadas a Supabase respetando RLS. Cuenta con protección `try/catch` al escribir cookies para evitar excepciones fatales y estados de carga colgados durante el renderizado de Server Components (donde las cookies son de solo lectura).
* **`service.ts` (Service Client):** Inicializado con la clave secreta `SUPABASE_SERVICE_ROLE_KEY`. **Bypassea por completo las políticas RLS**. Se usa exclusivamente en API de Next.js para ejecutar acciones en nombre del sistema (como crear pedidos, actualizar contadores de uso de cupones, consultar perfiles sin sesión, o inicializar buckets de almacenamiento). *Nunca se debe importar ni utilizar este cliente en componentes de cliente o archivos del navegador.*

### 4. Capas Adicionales de Seguridad del Panel de Base de Datos
Para salvaguardar la consola SQL e impedir accesos accidentales o maliciosos:
1. **Acceso Jerárquico por Claves Dinámicas:** El panel administrativo de base de datos (`/admin/bd`) requiere ingresar una clave dinámica de un solo uso que se guarda hasheada (SHA-256) en la tabla `admin_keys` si existen llaves activas en el sistema.
2. **Ocultación total de Claves:** La vista para administrar e inactivar llaves (`/admin/keys`) está excluida de los menús laterales tradicionales del dashboard. Se requiere presionar un atajo de teclado secreto (`Ctrl + Alt + K`) desde cualquier página del administrador para acceder a ella.
3. **Contraseña Maestra Adicional (MFA local):** Si la variable de entorno `MASTER_ADMIN_PASSWORD` está definida en el servidor, `/admin/keys` exige validar la contraseña maestra antes de mostrar el creador de llaves temporales.
4. **Revelado Bajo Demanda (key_value):** Cada llave en la lista de `/admin/keys` tiene un botón de revelar/ocultar que muestra el texto plano (`key_value`). Antes de revelar, se solicita la contraseña maestra (`MASTER_ADMIN_PASSWORD`) como verificación adicional. Una vez revelada, aparece un botón de copia al portapapeles.
5. **Protección contra Inyecciones SQL y SQL de Solo Lectura:** El endpoint `/api/admin/database` rechaza sentencias de escritura (solo permite `SELECT`, `SHOW`, `DESCRIBE` y `EXPLAIN`), detecta queries multi-statement (con `;` intermedio) y bloquea acceso a esquemas sensibles (`auth.`, `pg_`, `storage.`). El exportador de tablas `/api/admin/database/export` valida rigurosamente los nombres de las tablas mediante expresión regular (`/^[a-zA-Z0-9_]+$/`) antes de procesar las consultas dinámicas.
6. **Rate Limiting:** Todos los endpoints críticos de las APIs públicas y de administración cuentan con limitadores de velocidad usando la función RPC `increment_rate_limit` en Supabase (persistente entre serverless instances). En caso de fallo del RPC, el sistema opera en modo "best-effort" para no bloquear el panel admin en producción.
7. **Master Password Timing-Safe:** La verificación de `MASTER_ADMIN_PASSWORD` usa `crypto.timingSafeEqual()` con comparación de longitud previa para prevenir ataques de timing. Fail-closed: si no está configurada, retorna 403.
8. **Upload Validation:** Los endpoints de subida de imágenes (`/api/admin/upload-image`, `/api/profile/upload-avatar`) validan tipo MIME real (whitelist: JPEG, PNG, WebP, GIF, AVIF) y tamaño máximo (5 MB) antes de procesar.
9. **Error Handling Seguro:** Todos los endpoints de API usan el helper `apiError()` que oculta mensajes de error internos (detalles de Supabase, stack traces) y retorna solo `"Error interno del servidor"` al cliente. Los errores reales se registran en `console.error` con contexto.
10. **Service Client Mínimo:** Los endpoints públicos (`/api/payment-settings`, `/api/favorites`) usan el Server Client (`createClient()`) que respeta RLS en vez del Service Client, reduciendo la superficie de ataque. El uso del Service Client queda reservado exclusivamente para operaciones administrativas que requieren bypass legítimo de RLS.

---

## 🎨 7. Sistema de Diseño (Tailwind CSS v4)

La aplicación implementa un diseño cyberpunk inmersivo mediante variables CSS reactivas al tema oscuro y claro definidas en [globals.css](file:///g:/Proyectos/web-technofix-solutions/src/app/globals.css).

### Colores de Neon del Sistema
* **Verde Menta Cyber (`--accent-mint`):** `#00F5A0` (Oscuro) \| `#00A878` (Claro)
* **Cyan Tecno (`--accent-cyan`):** `#06B6D4` (Oscuro) \| `#0E7490` (Claro)
* **Magenta Glam (`--accent-magenta`):** `#D946EF` (Oscuro) \| `#C026D3` (Claro)

### Utilidades de Sombreado de Neón
Están disponibles en Tailwind mediante directivas `@utility`:
* `animate-pulse-glow`: Animación infinita de pulsaciones neón.
* `filter-glow-mint` / `filter-glow-magenta`: Aplica sombras de neón suaves a textos y logotipos vectoriales.
* `shadow-neon-mint` / `shadow-neon-magenta`: Sombras extendidas aplicadas a contenedores y botones interactivos.

---

## 🛒 8. Estado Global & Contextos de React

### 1. Estado Global: Zustand Store
El estado del carrito de compras y cupones se administra en [cartStore.ts](file:///g:/Proyectos/web-technofix-solutions/src/store/cartStore.ts) empleando el middleware `persist` para mantener el estado sincronizado con el almacenamiento local del navegador (`localStorage`).

### 2. Contexto de Autenticación (`AuthContext.tsx`)
El proveedor `AuthProvider` gestiona de forma centralizada la sesión de Supabase y el perfil extendido del usuario activo (incluyendo `role`, `fullName` y `avatarUrl`).
* **Optimización de Arranque**: En el montaje, utiliza `supabase.auth.getSession()` de forma sincrónica. Al leer del almacenamiento local, evita peticiones redundantes de red a Supabase Auth y acelera la carga inicial del sitio, mitigando bloqueos por arranques en frío (cold starts) de servidores gratuitos de Supabase.
* **Verificación de Email Obligatoria**: La función `signInWithEmail` verifica si `email_confirmed_at` es nulo tras un inicio de sesión exitoso. Si el correo no está verificado, cierra la sesión automáticamente y retorna un error descriptivo solicitando la verificación. En el registro, los componentes `AuthModal.tsx` y `login/page.tsx` muestran un aviso de confirmación enviada.
* **Separación de Reactividad y Cargas de Red (Prevención de Deadlocks)**:
  - El listener `onAuthStateChange` actualiza exclusivamente los estados locales de sesión y de usuario de forma directa y síncrona.
  - La carga del perfil extendido (`profiles`) se ejecuta en un `useEffect` aislado e independiente que reacciona a los cambios de `user?.id` únicamente cuando se cambia el usuario (evitando volver a consultar en actualizaciones recurrentes de tokens).
  - Esta arquitectura desacoplada previene ciclos de actualización infinita y bloqueos de red (deadlocks) al realizar consultas de base de datos durante eventos del ciclo de vida interno del Auth client de Supabase, garantizando que el inicio de sesión resuelva instantáneamente.
* **Estabilización de Interfaz (Navbar / Sidebar)**: Al mantener cargados los datos del perfil en memoria y no reestablecerlos a `null` de forma transitoria en las actualizaciones del token, se elimina por completo el parpadeo de datos del Navbar y la desaparición temporal de la opción "Administrador".
* **Nombre de Fallback**: Si el usuario no tiene configurado un nombre completo (`full_name`) en su perfil, el sistema autodefine el nombre visible como **"Usuario"** en español y **"User"** en inglés en el Navbar y la barra lateral de administración.

#### Estructura del Carrito
* **`items`**: Colección de objetos `CartItem` que contienen: ID de producto, cantidad, precio (absoluto), imagen, slug, la bandera `isBundle` para distinguir productos de paquetes, y opcionalmente `selectedVariation` con la variante elegida.
* **`discount`**: Monto acumulado de descuento actual restado al subtotal.
* **`couponCode`** / **`couponId`**: Registro del cupón activo.

#### Identificación Única de Ítems (Variaciones)
El carrito identifica cada ítem de forma única mediante la combinación de tres claves: `product_id`, `isBundle` y `selectedVariation?.id`. Esto permite que **el mismo producto con diferentes variaciones coexista como ítems independientes** en el carrito. Por ejemplo, un servicio de respaldo con variante "5 GB" y otro con variante "10 GB" se muestran y gestionan por separado.

#### Cálculo del Precio por Variante
Cuando un producto tiene variaciones habilitadas (`has_variations: true`), el precio almacenado en el carrito es el **precio absoluto de la variante** (`price_modifier`), **no** una suma sobre el precio base. Si el usuario selecciona la opción "Estándar (Base)", se utiliza el `price` original del producto. Esta lógica se implementa en `AddToCartSection` y `ServiceDetailClient`.

#### Métodos Principales:
* `addItem(product)`: Agrega o incrementa la cantidad de un artículo. Compara el ID del producto, la bandera `isBundle` y el `selectedVariation?.id` para determinar si el ítem ya existe en el carrito.
* `removeItem(productId, isBundle, selectedVariationId)`: Elimina un elemento específico del carrito identificado por su combinación única de claves.
* `updateQuantity(productId, quantity, isBundle, selectedVariationId)`: Modifica la cantidad de compra. Si la cantidad baja a `0`, invoca automáticamente `removeItem`.
* `applyCoupon(code, discount, type, couponId)`: Almacena el descuento calculado por la API y recalcula el monto final a pagar.

### 3. Hook `useFavorites`
Hook personalizado (`src/hooks/useFavorites.ts`) para gestionar favoritos de productos externos.
* **Internamente:** Usa `useSWR` para obtener los IDs favoritos del usuario desde `GET /api/favorites`.
* **Métodos:** `isFavorite(id)`, `toggleFavorite(id)`, `favorites` (conjunto de IDs).
* **Optimista:** Actualiza el estado local inmediatamente antes de enviar la petición POST/DELETE; revierte en caso de error.
* **Integración:** Usado en `ExternalProductCard.tsx` y `ExternalProductDetailClient.tsx` para mostrar el icono de corazón lleno/vacío.

---

## 🌐 9. Internacionalización (next-intl)

El proyecto cuenta con soporte bilingüe completo (español/inglés).

* **Enrutamiento:** Controlado por [routing.ts](file:///g:/Proyectos/web-technofix-solutions/src/i18n/routing.ts). Utiliza el esquema de idioma opcional (`localePrefix: "as-needed"`). Si la URL no contiene idioma, se asume español por defecto (`es`), mientras que para inglés las rutas se prefijan con `/en`.
* **Carga de Traducciones:** Realizada dinámicamente en [request.ts](file:///g:/Proyectos/web-technofix-solutions/src/i18n/request.ts). Los mensajes están divididos en archivos por namespace dentro de `messages/{locale}/` (ej: `messages/es/auth.json`, `messages/en/admin.json`). En `request.ts`, se importan todos los namespaces en paralelo mediante `Promise.all` y se mergean en un solo objeto con la misma estructura que antes, garantizando compatibilidad total con el código existente.
* **Namespaces disponibles (26 por idioma):** `common`, `auth`, `hero`, `product`, `externalProduct`, `bundle`, `checkout`, `profile`, `coupon`, `promo`, `productCatalog`, `externalProductsCatalog`, `cartOffcanvas`, `appointments`, `notifications`, `admin`, `footer`, `passwordStrength`, `appointmentPicker`, `statusBadge`, `deleteConfirm`, `imageUpload`, `recovery`, `pages`, `portraitGuard`, `mobileDebug`
* **Componentes:** Se utiliza `useTranslations` para traducir textos de forma reactiva y `useLocale` para identificar el idioma seleccionado actualmente en componentes de cliente.
* **Rich Text:** Para texto enriquecido con elementos React dentro de las traducciones, usa `t.rich("key", { tag: (chunks) => <Component>{chunks}</Component> })`. Los tags deben usar sintaxis HTML-like en el archivo JSON (`<tag>contenido</tag>`), no llaves (`{tag}`).

---

## 🚀 10. Despliegue en Vercel & SEO

### Generación Dinámica de Sitemap (`sitemap.ts`)
Para asegurar un SEO impecable, la plataforma cuenta con una API dinámica de sitemap. La función consulta los productos y paquetes activos en Supabase usando el cliente de servicio para generar un listado xml completo con las URL bilingües de cada elemento de forma automática:
* `/es/servicios/[slug]`
* `/en/servicios/[slug]`
* `/es/productos/[slug]`
* `/en/productos/[slug]`
* `/es/paquetes/[slug]`
* `/en/paquetes/[slug]`

### Despliegue
Al desplegar en Vercel, recuerda configurar obligatoriamente las siguientes variables de entorno:
1. `NEXT_PUBLIC_SUPABASE_URL`: Endpoint de tu instancia en Supabase.
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Clave anónima para consultas del cliente.
3. `SUPABASE_SERVICE_ROLE_KEY`: Clave administrativa para bypass de RLS en API.
4. `NEXT_PUBLIC_SITE_URL`: Dominio de producción (ej: `https://technofix.vercel.app`), necesario para inicializar enlaces en el generador de `robots.ts` y `sitemap.ts`.

> [!TIP]
> **Carga Infinita de Paquetes en Despliegues (Vercel):**
> La página pública de paquetes (`/paquetes`) cuenta con controles robustos contra cargas infinitas en producción. El spinner de carga cyberpunk se oculta de forma garantizada (`setLoading(false)`) ante cualquier error de red, fallo en el mapeo de categorías, o excepciones del cliente de base de datos de Supabase, aplicando tolerancia a fallos y mostrando un estado vacío/fallback elegante sin bloquear la UI.


---

## 📄 11. Sistema de Generación de Tickets en PDF (`@react-pdf/renderer`)

TechnoFix Solutions cuenta con un sistema nativo y premium de generación de comprobantes en PDF. Toda la renderización de la plantilla se realiza del lado del servidor utilizando la librería `@react-pdf/renderer`, lo que garantiza un archivo de alta fidelidad, de carga instantánea y libre de dependencias pesadas de navegadores (como Chromium/Puppeteer).

### 1. Plantilla Visual (`src/components/TicketPDF.tsx`)
La estructura y diseño del PDF están definidos mediante los componentes nativos de `@react-pdf/renderer` (`Document`, `Page`, `Text`, `View`, `StyleSheet` y `Font`):
* **Tipografía Premium**: Registra y aplica la fuente monoespaciada de alta fidelidad **JetBrains Mono** directamente desde su CDN de Google Fonts para dar una estética cyberpunk y técnica muy limpia.
* **Resiliencia Numérica**: Convierte todos los campos decimales provenientes de la base de datos (como `total` y `price_at_time`) de texto a números (`Number(valor) || 0`) antes de aplicar `.toFixed(2)` para evitar excepciones de formateo en tiempo de ejecución.

### 2. API Route de Generación (`GET /api/orders/[id]/pdf`)
Este endpoint de tipo API Route en Next.js corre bajo el entorno **Node.js** nativo:
* **Flujo de Seguridad**:
  1. Valida la sesión del usuario mediante cookies seguras.
  2. Mediante `verifyAdminAccess`, permite la generación del PDF solo si el usuario que lo solicita es el **dueño de la orden** O si tiene un rol de **administrador**.
  3. Utiliza la clave secreta `SUPABASE_SERVICE_ROLE_KEY` temporalmente a través del Service Client (`createServiceClient`) para eludir RLS de forma segura y leer el perfil del cliente para rellenar los datos.
* **Integración del Empaquetador (Turbopack)**: Para evitar fallos de empaquetado y envolturas CommonJS/ESM en el compilador de Next.js, se importa explícitamente el método de forma nombrada: `import { renderToBuffer } from "@react-pdf/renderer"`.
* **Retorno de Flujo**: Devuelve los bytes del PDF directamente en la respuesta HTTP con las cabeceras `"Content-Type": "application/pdf"` y `"Content-Disposition": "inline; filename=..."`.

### 3. Puntos de Descarga Disponibles
El botón premium de **"Descargar PDF"** con micro-animaciones glow y diseño glassmorphism está integrado en los siguientes puntos:
* **Cliente – Detalle del Ticket**: `/mis-citas/[orderId]/ticket` → Botón de descarga en el encabezado de la orden.
* **Cliente – Historial de Citas**: `/mis-citas` → Botón con icono Lucide `Download` para todas las citas activas sin cerrar.
* **Administrador – Órdenes**: `/admin/ordenes` → Botón en el encabezado del modal de visualización de detalles de orden para los administradores.

### 4. Lógica Condicional: Dirección de Envío vs. Servicio Remoto
Tanto la plantilla del PDF, las notificaciones de WhatsApp, la interfaz de cliente y el panel de administración analizan la propiedad `shipping_address.service_type` (con valor `"remote"` o `"on_site"`) para determinar dinámicamente el comportamiento y la visualización de la información:
* **Cliente - Ticket de la Cita (`TicketClient.tsx`)**: Si es un servicio remoto, se oculta la sección de dirección física de envío, deshabilitando su edición. En su lugar, se renderiza un bloque de soporte interactivo con instrucciones de TeamViewer (incluyendo un enlace directo de descarga oficial de TeamViewer y un aviso para preparar el ID y la contraseña temporal).
* **Administrador - Modales de Orden (`/admin/ordenes`)**: Los formularios de edición y visualización de detalles ocultan dinámicamente los campos de dirección de envío y muestran los detalles de conexión remota cuando se detecta el tipo de servicio remoto, manteniendo el panel ordenado y limpio.
* **Comprobante en PDF (`TicketPDF.tsx`)**: En el bloque de dirección, si es un servicio remoto, imprime de forma destacada en color verde neón la leyenda **"SERVICIO REMOTO"**. En caso contrario, imprime la dirección física estructurada completa (`address`, `city`, `state`, `zip`).

---

## 💳 12. Integración de Métodos de Pago y Simulación (PayPal & Mercado Pago)

La plataforma soporta la activación y desactivación dinámica de métodos de pago tradicionales e integraciones virtuales de comercio electrónico:

### 1. Configuración de Base de Datos (`payment_settings`)
Las configuraciones se guardan en un único registro global (con ID = 1) en la tabla `payment_settings` que incluye los siguientes campos para controlar las pasarelas:
* `accept_paypal` (BOOLEAN): Activa/Desactiva el botón de pago con PayPal.
* `accept_mercadopago` (BOOLEAN): Activa/Desactiva el botón de pago con Mercado Pago.
* `accept_cash` / `min_percentage` / `bank_name` / `account_holder` / `interbank_key`.

### 2. Panel del Administrador (`/admin/cobros`)
El panel de cobros cuenta con selectores de tipo switch para habilitar o deshabilitar de forma inmediata PayPal y Mercado Pago en la pasarela pública. Estos cambios actualizan la base de datos a través de `PUT /api/admin/payment-settings`.

### 3. Pasarela de Pago Simulada (`/checkout`)
* Se obtienen los estados activos de `/api/payment-settings`.
* Si están activas las opciones, se muestran botones estilizados de alta fidelidad:
  * **PayPal**: Botón amarillo corporativo. Al hacer clic, abre un flujo de pago simulado en ventana emergente (modal).
  * **Mercado Pago**: Botón azul corporativo. Al hacer clic, abre un formulario flotante interactivo de ingreso de tarjeta simulado.
* Una vez completado el pago simulado, la orden es confirmada guardando el método de pago correspondiente.

---

## 🇲🇽 13. Estandarización de Divisa (MXN)

Toda la plataforma ha sido estandarizada para operar en Pesos Mexicanos. Se aplican las siguientes pautas visuales de forma estricta:
* Todo precio o valor monetario (incluyendo subtotales, descuentos de cupones, recargos y totales de facturación) debe terminar de forma explícita con el sufijo `" MXN"` precedido por el símbolo de pesos (ejemplo: `"$1,250.00 MXN"`).
* Esta consistencia se aplica globalmente tanto en componentes del catálogo de servicios y paquetes (`ServiceCard`, `BundleCard`), carrito de compras, resumen de checkout, panel de administración de órdenes y en el ticket PDF autogenerado.
* **Utilidad `formatPrice`** (`src/lib/formatPrice.ts`): Centraliza el formateo de precios usando `toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })` para agregar separadores de miles con comas automáticamente. Exporta `formatPrice(value: number): string` (incluye `$` + ` MXN`) y `formatPriceValue(value: number): string` (solo el número formateado, sin moneda). Todos los componentes deben usar `formatPrice()` para mantener consistencia global.

---


## 🔑 14. Flujo de Recuperación de Contraseña

El sistema proporciona un flujo completo de recuperación de contraseña integrado con Supabase Auth:

### 1. Solicitud (`/recuperar-password`)
* El usuario ingresa su correo electrónico registrado.
* Se invoca `supabase.auth.resetPasswordForEmail()` con un `redirectTo` apuntando a `/reset-password`.
* Se muestra un mensaje de confirmación informando que el enlace fue enviado.

### 2. Restablecimiento (`/reset-password`)
* El usuario llega desde el enlace de correo con un token en la URL.
* Supabase Auth detecta el token automáticamente en el evento `PASSWORD_RECOVERY` del listener `onAuthStateChange`.
* El formulario permite ingresar una nueva contraseña con confirmación y un indicador visual de fortaleza.
* Se invoca `supabase.auth.updateUser({ password })` para actualizar.

### 3. Componente `PasswordStrength`
Indicador interactivo reutilizable (`src/components/PasswordStrength.tsx`) que evalúa:
* Longitud mínima (≥ 8 caracteres)
* Presencia de mayúsculas
* Presencia de números
* Presencia de caracteres especiales
* Muestra una barra de progreso con color y texto según el nivel (Débil / Media / Fuerte / Muy fuerte).
* Integrado en los formularios de registro (`AuthModal.tsx`, `login/page.tsx`) y en la página de restablecimiento.

### 4. Componente `PasswordInput`
Campo de contraseña reutilizable con botón de visibilidad (`src/components/PasswordInput.tsx`). Implementa un toggle ojo 👁️ para mostrar/ocultar el texto. Se integra automáticamente en `FormField.tsx` cuando `type="password"` y se usa directamente en:
* `login/page.tsx` — inicio de sesión
* `AuthModal.tsx` — registro e inicio de sesión modal
* `reset-password/page.tsx` — nueva contraseña + confirmación
* `admin/bd/page.tsx` — clave de acceso a base de datos
* `admin/keys/page.tsx` — entrada de contraseña maestra

---

## 📜 15. Página de Términos y Condiciones

La página `/terminos` presenta un Aviso de Privacidad bilingüe (español/inglés) conforme a la **Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)** de México.

### Contenido
* Identificación del responsable (TechnoFix Solutions)
* Datos personales recabados y finalidades
* Fundamento legal y derechos ARCO
* Medidas de seguridad implementadas
* Política de cookies y uso de servicios de terceros
* Mecanismos de actualización del aviso

---


## 🖥️ 16. Configuración de Base de Datos desde Cero

Cada desarrollador debe crear su **propio proyecto Supabase** para trabajar. Esto evita conflictos y exposiciones de datos sensibles.

### Paso 1: Crear un proyecto nuevo

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard) → **New Project**
2. Asígnale un nombre único que te identifique (ej: `technofix-dev-tunombre`)
3. Elige región y contraseña de base de datos
4. Espera el aprovisionamiento

### Paso 2: Obtener credenciales

En la sección **Project Settings → API** de tu proyecto, copia:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Anon / Public Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Service Role Key** → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ mantenla secreta, nunca la subas al repositorio)

Configúralas en `.env.local`:

```bash
copy .env.example .env.local
```

### Paso 3: Crear tablas

Ejecuta `supabase/schema.sql` en el **SQL Editor** de tu proyecto. Esto crea:

- 15 tablas públicas con RLS, políticas, índices y triggers
- Funciones RPC (`execute_sql`, `check_user_exists`, `preserve_role_on_update`)
- Vista `table_columns` para el navegador de tablas del admin

Para vaciar los datos sin eliminar las tablas, usa `supabase/clean_db.sql`.

### Paso 4: Poblar datos de prueba

Ejecuta `supabase/seed_data.sql` en el **SQL Editor** para insertar:

- 4 categorías, 12 productos, 3 cupones, 2 paquetes
- Slots de citas para los próximos 30 días hábiles
- Configuración de pagos y notificación de bienvenida

O usa el script automatizado (requiere `.env.local` configurado):

```bash
node scripts/reset-debug-db.cjs
```

### Paso 5: Crear usuarios desde la app

Los usuarios de prueba deben registrarse manualmente desde la aplicación para evitar errores del servicio de autenticación (ver sección [Configuración de Usuarios de Prueba](#-21-configuración-de-usuarios-de-prueba)).

### Archivos SQL incluidos

| Archivo | Propósito |
|---|---|
| `supabase/schema.sql` | Creación completa del esquema (tablas, RLS, funciones) |
| `supabase/seed_data.sql` | Datos de demostración (productos, cupones, bundles) |
| `supabase/clean_db.sql` | Vacía todos los datos respetando dependencias FK |
| `scripts/reset-debug-db.cjs` | Script automatizado que vacía + repuebla vía API REST |

---

## 🦶 17. Footer Global Minimalista (`Footer.tsx`)

El componente `src/components/Footer.tsx` es un footer limpio, completamente bilingüe, que se renderiza en la plantilla pública (`src/app/[locale]/(public)/layout.tsx`).

### Contenido del Footer
* **Copyright**: `© {año} TECHNOFIX. ALL RIGHTS RESERVED.` / `TODOS LOS DERECHOS RESERVADOS.`
* **Términos de Uso**: Enlace localizado a `/terminos`.
* **Política de Privacidad**: Enlace localizado a `/terminos` (misma página, sección de Aviso de Privacidad).
* **Contacto**: Enlace `mailto:contacto@technofix.solutions`.

> [!IMPORTANT]
> **Regla de diseño**: El footer NO debe incluir el logo de TechnoFix ni duplicar los enlaces de navegación que ya contiene el Navbar (productos, cupones, etc.). Su único propósito es proporcionar información legal y de contacto.

### i18n del Footer
El componente usa `useLocale()` de `next-intl` para detectar el idioma activo y renderiza directamente cadenas bilingües en línea (sin namespace de traducción propio), ya que el contenido es mínimo y estático.

---

## 🔗 18. Política de Términos y Privacidad — Links en el Sitio

Los textos **"Términos y Condiciones"** y **"Política de Privacidad"** deben ser siempre **enlaces clicables** a `/terminos` en cualquier punto del sitio donde aparezcan.

### Implementación actual
| Ubicación | Implementación |
|---|---|
| `src/components/Footer.tsx` | Links `<Link href="/terminos">` separados para Términos y Privacidad |
| `src/app/[locale]/(public)/login/page.tsx` | Texto del disclaimer de login con `<Link href="/terminos">` para cada concepto |

### Guía para nuevas páginas
Al agregar cualquier formulario de registro o consentimiento, usa siempre el componente `<Link>` de `@/i18n/routing` (no `next/link`) para que los enlaces respeten el prefijo de idioma automáticamente:

```tsx
import { Link } from "@/i18n/routing";

// Correcto:
<Link href="/terminos" className="text-accent-mint hover:underline">
  {isEn ? "Terms & Conditions" : "Términos y Condiciones"}
</Link>
```

### Página `/terminos`
La página `src/app/[locale]/(public)/terminos/page.tsx` contiene:
1. **Aviso de Privacidad Integral** (LFPDPPP) — sin mención de facturación.
2. **Términos y Condiciones de Servicio** — compromisos, pagos y garantías.
3. **Seguridad de la Información** — RLS y cifrado SSL.

---

## 📝 19. Convenciones y Buenas Prácticas de Código

Para mantener la base de código limpia y libre de fallos durante el desarrollo, respeta siempre las siguientes convenciones:

1. **Uso de "use client":** Solo declara componentes de cliente si necesitas usar hooks de estado de React (`useState`, `useEffect`), interactuar con Zustand, consumir contextos de temas/toasts o manejar eventos interactivos del navegador.
2. **Imports Absolutos:** Utiliza siempre el alias `@/` mapeado al directorio `/src` (ej: `import { useAuth } from "@/context/AuthContext"`). Nunca utilices paths relativos complejos (`../../components/...`).
3. **Control de RLS en Supabase:** Al modificar la estructura de base de datos en `supabase/schema.sql`, asegúrate de habilitar RLS en cada tabla y definir políticas adecuadas para clientes y administradores.
4. **Validaciones en API:** Valida la presencia de parámetros obligatorios y el tipo de dato recibido de peticiones de usuario.
5. **Commits Limpios:** Sigue la convención de commits descriptivos en español sobre tus cambios de código.

---

## 🔄 20. Sincronización de Precios — Mercado Libre

### Visión General
Para productos externos de Mercado Libre, el sistema puede sincronizar precios automáticamente. ML bloqueó el acceso a su API de items para productos de terceros (error `403 PA_UNAUTHORIZED_RESULT_FROM_POLICIES`), por lo que se usa **web scraping** de la página pública del producto.

### Flujo de Sincronización
1. **Admin ingresa la URL de afiliado** (`external_url` — ej: `meli.la/...`) y opcionalmente la **URL real del producto** (`sync_url` — ej: `https://www.mercadolibre.com.mx/p/MLM...`).
2. Al hacer clic en **Sync Now**, el endpoint `PUT /api/admin/external-products/sync`:
   - Extrae el `store_product_id` de `sync_url` o `external_url`
   - Construye la URL pública del producto y raspa el HTML
   - Extrae precio, descuento y título via JSON-LD (`<script type="application/ld+json">`) o regex de respaldo
   - Actualiza `price`, `original_price` y `last_synced_at`
3. El **botón "Comprar"** en la UI pública sigue usando `external_url` (link de afiliado) para preservar la comisión.

### Web Scraping (`src/lib/ml-api.ts`)
* **User-Agent:** Se usa un User-Agent de Chrome real para evitar bloqueos.
* **JSON-LD:** Primero intenta extraer datos del script `application/ld+json` con `@type: "Product"`.
* **Regex:** Si no encuentra JSON-LD, usa regex sobre el HTML para precio, descuento y moneda.
* **Fallback de URL:** Si `sync_url` está presente se usa para raspar; si no, se construye desde el `store_product_id` usando el dominio correspondiente (`mercadolibre.com.mx` para `MLM`, etc.).

### OAuth2 (Token de Acceso)
Aunque la API de items ya no funciona para productos de terceros, el flujo OAuth2 se mantiene para posible uso futuro:
1. Visitar `GET /api/ml-callback` → autorizar la app de ML.
2. Copiar el `ML_REFRESH_TOKEN` generado.
3. Configurar en Vercel: `ML_CLIENT_ID`, `ML_CLIENT_SECRET`, `ML_REFRESH_TOKEN`.
4. El sistema renueva el `access_token` automáticamente cada 6 horas.
5. **PKCE:** El flujo OAuth2 implementa PKCE (code verifier + code challenge) obligatorio cuando Refresh Token está habilitado.

### Programación Automática (cron-job.org)
1. Crear cuenta en [cron-job.org](https://cron-job.org).
2. Configurar job: `POST https://web-technofix-solutions.vercel.app/api/cron/sync-prices`
3. Header: `Authorization: Bearer {CRON_SECRET}`
4. Frecuencia: cada 6 horas.

---

## 👥 21. Configuración de Usuarios de Prueba

Para evitar errores con el servicio de autenticación de Supabase (Gotrue), los usuarios **no se insertan directamente en `auth.users`** desde el seed. En su lugar, deben crearse manualmente mediante el formulario de registro de la aplicación.

### Paso 1: Registrar usuarios desde la app

1. Inicia el servidor de desarrollo: `npm run dev`
2. Abre [http://localhost:3000](http://localhost:3000)
3. Haz clic en **Iniciar Sesión** → **Registrarse**
4. Crea el **administrador**:
   - Email: `admin@technofix.com`
   - Contraseña: `TechnoFix2024!`
   - Nombre: `Admin TechnoFix`
5. Crea el **cliente**:
   - Email: `cliente@technofix.com`
   - Contraseña: `TechnoFix2024!`
   - Nombre: `Cliente Demo`

### Paso 2: Verificar email y asignar rol admin

Ejecuta estos comandos en el **SQL Editor** de Supabase (o mediante la consola SQL del panel admin):

```sql
-- Confirmar emails (si la app no autoconfirmó automáticamente)
UPDATE auth.users SET email_confirmed_at = now() WHERE email = 'admin@technofix.com';
UPDATE auth.users SET email_confirmed_at = now() WHERE email = 'cliente@technofix.com';

-- Promover al administrador
UPDATE public.profiles SET role = 'admin' WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@technofix.com');
```

### Paso 3: Repoblar datos de prueba

Una vez creados los usuarios, ejecuta el seed para poblar las tablas públicas (categorías, productos, cupones, etc.):

```sql
-- Ejecutar en el SQL Editor de Supabase
-- Copia y pega el contenido completo de supabase/seed_data.sql
```

El seed actualizará automáticamente los perfiles con teléfonos de prueba y el rol de administrador.

### Credenciales de prueba

| Rol | Email | Contraseña |
|---|---|---|
| 🛡️ Administrador | `admin@technofix.com` | `TechnoFix2024!` |
| 👤 Cliente | `cliente@technofix.com` | `TechnoFix2024!` |

### Solución de problemas

| Problema | Causa | Solución |
|---|---|---|
| `Database error querying schema` al iniciar sesión | Gotrue (Auth service) corrupto | Los usuarios se crearon directamente en `auth.users` en vez de mediante la app. Elimínalos desde el SQL Editor (`DELETE FROM auth.users WHERE email IN ('admin@technofix.com', 'cliente@technofix.com')`) y créalos de nuevo desde la app. |
| Error 500 al abrir "Authentication" en dashboard | Gotrue caído | Usa el SQL Editor para cualquier operación sobre `auth.users`. |
| El logo de admin no aparece en el navbar | Sin rol admin en `profiles` | Ejecuta el UPDATE correspondiente del Paso 2. |

---

<div align="center">
  <sub>Guía Oficial de Desarrollo • <strong>TechnoFix Solutions</strong></sub>
</div>

<div align="center">
  <img src="public/images/logo-dark.svg" alt="TechnoFix Solutions" width="400" />
  <p><em>Tu tienda cyberpunk de tecnología</em></p>

![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-green?logo=supabase)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)

</div>

---

## 🚀 Características

- 🎨 Diseño cyberpunk con modo claro/oscuro
- 🌐 Internacionalización completa (español/inglés) con namespaces modulares
- 🔄 **Productos → Servicios**: El catálogo original de productos fue renombrado a "Servicios" con nuevos componentes `ServiceCard`/`ServiceDetailClient` y rutas `/servicios`
- 🏪 **Productos Externos**: Nueva sección de productos con enlace a tiendas externas, tabla `external_products`, vista pública en `/productos` y admin CRUD en `/admin/productos-externos`. Cuenta con **sincronización automática de precios** desde Mercado Libre (web scraping con respaldo de API oficial) y separación de URL de afiliado (`external_url`) vs URL de sincronización (`sync_url`).
- ⭐ **Favoritos**: Sistema de favoritos por usuario autenticado (tabla `favorites` con RLS) integrado en tarjetas de productos externos
- 📦 **Variaciones de Productos**: Múltiples variaciones bilingües con asignación de precios absolutos independientes y opción de precio base estándar.
- 🏷️ **Tags de Detalle Administrables**: Etiquetas inferiores de envío, garantía y devolución personalizables individualmente por producto y paquete desde el administrador.
- 📂 **Multi-Categorías**: Cada producto y paquete puede pertenecer a múltiples categorías simultáneamente mediante tablas puente (`product_categories`, `bundle_categories`), resolviendo conflictos de relaciones múltiples de base de datos de manera robusta.
- ⏳ **Resiliencia en Carga**: Animaciones de carga fluidas y optimizadas para evitar bucles infinitos en producción (Vercel) ante demoras o errores de conexión de base de datos.
- 🖼️ **Exportación de Imágenes con QR**: Generación de tarjetas promocionales PNG (9:16 y 16:9) con código QR integrado para servicios, paquetes y productos externos mediante `html-to-image` + `qrcode`. Las imágenes se optimizan automáticamente a WebP calidad 0.85 con `imageSmoothingQuality: high` y máximo 800px manteniendo la relación de aspecto.
- 👤 **Perfil del Usuario con Avatar**: Autenticación segura (email + Google) con visualización de avatar en el Navbar. Incluye una interfaz de recorte circular mediante canvas HTML5 y conversión automática a formato **WebP** antes de la subida para ahorrar espacio y mejorar el rendimiento de la base de datos.
- 🔑 **Reset de Contraseña desde Admin**: Los administradores pueden resetear la contraseña de cualquier usuario desde el panel de usuarios. Genera contraseñas aleatorias seguras (12 caracteres, `crypto.getRandomValues`) o permite ingresar una personalizada. La actualización se realiza mediante `supabase.auth.admin.updateUserById()`.
- 🖼️ **Imágenes Optimizadas Automáticamente**: Al subir imágenes para productos, paquetes y servicios (componente `ImageUpload`), se redimensionan a máximo 800px manteniendo la relación de aspecto original (sin recortar), con `imageSmoothingQuality: high` para evitar pixelado, y se convierten a WebP calidad 0.85.
- 🔐 **Campos de Contraseña con Visibilidad**: Todos los campos de contraseña del proyecto incluyen botón ojo 👁️ para mostrar/ocultar, implementado mediante el componente `PasswordInput`
- 🚫 **Validación de Duplicados**: Verificación automática en tiempo real de números de teléfono y direcciones de correo electrónico duplicadas utilizando una función RPC de base de datos (`check_user_exists`) e índices parciales únicos, protegiendo tanto el registro como la actualización de perfiles.
- ⚡ **Optimización Supabase Free tier**: Índices específicos en claves foráneas en la base de datos para evitar escaneos de tabla completos, manteniendo un consumo óptimo de CPU en la capa gratuita de Supabase.
- 🧹 **Consola SQL con Limpieza**: Botones rápidos de "Limpiar" integrados en la consola SQL, previsualización de exportaciones y scripts del panel de base de datos del administrador.
- 📄 **Generación de Tickets en PDF**: Plantilla premium limpia de alta fidelidad generada en el servidor mediante `@react-pdf/renderer` con tipografía JetBrains Mono y descarga directa. Disponible tanto en la vista del ticket del cliente (`/mis-citas/[id]/ticket`) como en el listado de citas activas del cliente y en el panel de órdenes del administrador. Muestra logo, datos del cliente, detalles del servicio, artículos y totales. Indica automáticamente **"SERVICIO REMOTO"** si el servicio es en línea, o la dirección física completa si es a domicilio. El mismo formato condicional aplica a la notificación de WhatsApp.
- 🛒 Carrito de compras con soporte para múltiples variantes del mismo producto y cupones de descuento
- 🏷️ **Página de Promociones con Filtros**: La página `/promociones` muestra todos los productos con descuento (servicios, paquetes y productos externos) con pestañas de filtro: **Todos**, **Servicios**, **Paquetes** y **Productos** (externos).
- ✅ **Validación Inteligente de Checkout**: El botón de confirmar pedido se habilita solo cuando los campos requeridos están completos: teléfono + fecha/hora (remoto) o dirección completa (domicilio, excepto No. Interior).
- 📜 **Términos y Condiciones (LFPDPPP)**: Página bilingüe de Aviso de Privacidad conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares de México. Los textos de "Términos y Condiciones" y "Política de Privacidad" son enlaces clicables a `/terminos` en todas las páginas del sitio donde aparecen (login, footer). Se eliminó la mención de facturación al no ser un servicio activo.
- 🦶 **Footer Minimalista**: Footer global simplificado que muestra únicamente copyright, enlace a Términos de Uso, enlace a Política de Privacidad y correo de contacto. Sin logo redundante ni duplicar enlaces del Navbar. Totalmente bilingüe.
- 🖥️ **Soporte Remoto TeamViewer**: Banner condicional en checkout con enlace oficial de descarga, visible solo para servicios remotos.
- 📧 **Verificación de Email Obligatoria**: Bloqueo de inicio de sesión si el correo no ha sido verificado, con invalidación automática de sesión y aviso de confirmación tras el registro.
- 🔑 **Recuperación de Contraseña**: Flujo completo (`/recuperar-password` → `/reset-password`) con indicador interactivo de fortaleza de contraseña (`PasswordStrength`).
- 💳 **Métodos de Pago Públicos**: Endpoint público `/api/payment-settings` que carga la configuración de pago sin requerir autenticación administrativa.
- 💳 **PayPal y Mercado Pago**: Integración de interfaz lista para PayPal y Mercado Pago, editable dinámicamente desde el panel del administrador y disponible en checkout.
- 🇲🇽 **Moneda Principal MXN**: Estandarización de toda la plataforma a Pesos Mexicanos (MXN) para precios, cupones y cobros. Todos los precios se formatean globalmente con separador de miles (comas) y 2 decimales mediante la utilidad `formatPrice()` en `src/lib/formatPrice.ts`, asegurando consistencia en tarjetas, carrito, checkout, PDFs y panel admin.
- 📅 Citas con calendario interactivo y persistencia de notificaciones (marcado explícito).
- 📱 Totalmente responsive (móvil, tablet, escritorio)
- 🔔 Notificaciones en tiempo real para usuarios con panel CRUD admin (listar, crear, editar, desactivar)
- 👥 Panel de administración completo con:
  - 🗄️ **Consola SQL**: Ejecuta consultas SELECT sobre Supabase (requiere función `execute_sql`)
  - 📋 **Navegador de Tablas**: Explora datos de cualquier tabla con búsqueda por columna y paginación
  - 📤 **Exportación DDL/DML**: Genera scripts SQL de estructura o datos de tablas seleccionadas
  - 🔄 **Scripts de Administración**: Genera scripts para truncar, resetear IDs, y poblar datos de prueba
  - 📊 **Queries de Solo Lectura**: Consultas predefinidas (conteos, órdenes recientes, productos top, etc.) sin necesidad de funciones custom
  - 🔐 **Protección por Claves Dinámicas**: Acceso al panel de BD protegido por llaves temporales hasheadas
  - 🖼️ **Auditoría de Almacenamiento**: Escanea los buckets `product-images` y `avatars`, detecta archivos huérfanos y permite eliminarlos de forma segura agrupando por bucket
- 🔒 Autenticación segura (email + Google)


---

## ⚡ Tecnologías

| Capa         | Stack                                   |
| ------------ | --------------------------------------- |
| **Frontend** | Next.js 16, TypeScript, Tailwind CSS v4 |
| **Backend**  | Supabase (PostgreSQL, Auth, Storage)    |
| **Estado**   | Zustand                                 |
| **I18n**     | next-intl                               |
| **Iconos**   | Lucide React                            |
| **PDF Gen**  | @react-pdf/renderer                     |

---

## 📦 Instalación rápida

### Requisitos previos

- [Node.js ≥ 20](https://nodejs.org)
- Cuenta gratuita en [Supabase](https://supabase.com)

### 1. Clonar el repositorio

```bash
git clone https://github.com/GoldenFenix92/web-technofix-solutions.git
cd web-technofix-solutions
```

### 2. Instalar dependencias

```bash
npm install
```

> [!IMPORTANT]
> **Error de directiva de ejecución en Windows (PowerShell):**
> Si al ejecutar `npm` obtienes el error _"cannot be loaded because running scripts is disabled on this system"_, ejecuta este comando en tu terminal de PowerShell para habilitar la ejecución de scripts locales:
>
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```
>
> O bien, puedes correr los comandos de npm delegándolos al Símbolo del Sistema (CMD) desde PowerShell:
>
> ```bash
> cmd /c npm install
> ```

### 3. Configurar variables de entorno

Copia el archivo de plantilla y completa tus credenciales de Supabase:

```bash
copy .env.example .env.local
```

Abre `.env.local` y completa los siguientes valores:

| Variable                        | Descripción                                                          |
| ------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL de tu proyecto Supabase (ej: `https://your-project.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave pública anónima de la sección API                              |
| `SUPABASE_SERVICE_ROLE_KEY`     | Clave secreta administrativa (Service Role)                          |
| `MASTER_ADMIN_PASSWORD`         | Contraseña maestra para proteger la creación de claves dinámicas     |

### 4. Crear tu propio proyecto Supabase

Este proyecto necesita una base de datos PostgreSQL. **No uses la base de datos de producción ni de debug del repositorio original**. Crea tu propia instancia:

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard) → **New Project**
2. Ponle un nombre único (ej: `technofix-dev-tunombre`)
3. Elige una región cercana y una contraseña de base de datos segura
4. Espera a que termine el aprovisionamiento (~2 min)

### 5. Configurar variables de entorno

Copia el archivo .env.local de ejemplo y complétalo con los datos de **tu** proyecto:

```bash
copy .env.example .env.local
```

Abre `.env.local` y reemplaza los valores:

| Variable                        | Dónde obtenerla                                                |
| ------------------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Project Settings → API → Project URL                           |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → Anon / Public Key                     |
| `SUPABASE_SERVICE_ROLE_KEY`     | Project Settings → API → Service Role Key (⚠️ mantener secreta) |
| `MASTER_ADMIN_PASSWORD`         | Opcional: contraseña maestra para el panel admin                |

> [!IMPORTANT]
> **Nunca subas `.env.local` al repositorio.** El `.gitignore` ya lo excluye automáticamente. Tampoco compartas tu `SUPABASE_SERVICE_ROLE_KEY` — da acceso administrativo total a tu base de datos.

### 6. Crear las tablas

En tu proyecto de Supabase, ve al **SQL Editor** y ejecuta el contenido de:

```
supabase/schema.sql
```

Este script crea todas las tablas, índices, políticas RLS y funciones necesarias.

Para limpiar los datos sin borrar las tablas, usa:

```
supabase/clean_db.sql
```

### 7. Poblar datos de prueba (opcional)

Si deseas precargar datos de demostración (categorías, productos, cupones, etc.):

1. Ejecuta el contenido de `supabase/seed_data.sql` en el **SQL Editor**
2. Crea los usuarios de prueba desde la aplicación (ver sección [Usuarios de prueba](#-usuarios-de-prueba))

También puedes usar el script automatizado:

```bash
# Requiere .env.local configurado con NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY
node scripts/reset-debug-db.cjs
```

> [!TIP]
> El script `reset-debug-db.cjs` vacía y repuebla todas las tablas públicas automáticamente usando la API REST de Supabase. Los usuarios deben crearse manualmente desde la app.

### 8. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) 🎉

### 9. Crear usuarios de prueba

Sigue las instrucciones en la sección [Usuarios de prueba](#-usuarios-de-prueba) más abajo.

---

## 🧪 Usuarios de prueba

| Rol              | Email                   | Contraseña      |
| ---------------- | ----------------------- | --------------- |
| 🛡️ Administrador | `admin@technofix.com`   | `TechnoFix2024!` |
| 👤 Cliente       | `cliente@technofix.com` | `TechnoFix2024!` |

### Crear usuarios manualmente

Los usuarios deben registrarse desde la propia aplicación (no se insertan directamente en la BD):

1. Inicia el servidor: `npm run dev`
2. Abre [http://localhost:3000](http://localhost:3000)
3. Haz clic en **Iniciar Sesión** → **Registrarse**
4. Crea el **administrador** con email `admin@technofix.com` y contraseña `TechnoFix2024!`
5. Crea el **cliente** con email `cliente@technofix.com` y contraseña `TechnoFix2024!`

Después de registrar cada uno, ejecuta estos comandos en el **SQL Editor** de Supabase:

```sql
-- Confirmar email (si no se autoconfirmó)
UPDATE auth.users SET email_confirmed_at = now() WHERE email = 'admin@technofix.com';
UPDATE auth.users SET email_confirmed_at = now() WHERE email = 'cliente@technofix.com';

-- Asignar rol administrador
UPDATE public.profiles SET role = 'admin' WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@technofix.com');
```

> [!TIP]
> Una vez creados los usuarios, puedes repoblar las tablas públicas con `supabase/seed_data.sql` sin perder las cuentas de autenticación. El seed actualiza los perfiles automáticamente.

---

## 📜 Scripts disponibles

| Comando         | Descripción                                                          |
| --------------- | -------------------------------------------------------------------- |
| `npm run dev`   | Inicia el servidor de desarrollo local con soporte Turbopack         |
| `npm run build` | Compila la aplicación y genera la versión optimizada para producción |
| `npm run start` | Inicia el servidor de producción (requiere `build` previo)           |
| `npm run lint`  | Ejecuta el análisis de linter y validación de sintaxis/TypeScript    |

---

## 📂 Estructura del proyecto

```
src/
├── app/
│   ├── [locale]/(public)/          # Páginas públicas localizadas
│   │   ├── terminos/               # Aviso de Privacidad (LFPDPPP)
│   │   ├── recuperar-password/     # Solicitud de restablecimiento
│   │   └── reset-password/         # Formulario de nueva contraseña
│   ├── api/
│   │   ├── payment-settings/       # Configuración pública de métodos de pago
│   │   ├── coupons/
│   │   │   ├── validate/           # Validación de cupones con control de uso
│   │   │   └── usages/             # Historial de usos del usuario autenticado
│   │   ├── orders/                 # Creación de pedidos con tracking de cupones
│   │   └── notifications/          # Consulta y estado de notificaciones de usuario
│   └── admin/                      # Panel de administración
├── components/
│   ├── BundleCard.tsx              # Tarjeta reutilizable de paquetes
│   ├── PasswordStrength.tsx        # Indicador de fortaleza de contraseña
│   └── TicketPDF.tsx               # Plantilla PDF con logo vectorizado
├── context/                        # AuthContext, ThemeContext, ToastContext
├── lib/supabase/                   # Clientes (Client, Server, Service)
└── store/                          # Zustand (carrito, cupones)
```

---

## 🤝 Contribuir

¿Quieres mejorar TechnoFix? **¡Las contribuciones son bienvenidas!**

1. Haz un **fork** del repositorio.
2. Crea tu rama: `git checkout -b feature/mi-mejora`
3. Realiza tus cambios y haz commit: `git commit -m "Agrega mi mejora"`
4. Envía un **Pull Request** 🚀

---

## 📄 Licencia

Este proyecto es de código abierto bajo la licencia **MIT**.

---

> 📖 **¿Eres desarrollador?** Consulta la [Guía de Desarrollo](docs/DEVELOPER.md) para detalles técnicos completos.

---

<div align="center">
  <sub>Hecho 😎 por <strong>TechnoFix Solutions</strong></sub>
</div>

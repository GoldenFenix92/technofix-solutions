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
- 🌐 Internacionalización completa (español/inglés)
- 📦 **Variaciones de Productos**: Múltiples variaciones bilingües con asignación de precios absolutos independientes y opción de precio base estándar.
- 🏷️ **Tags de Detalle Administrables**: Etiquetas inferiores de envío, garantía y devolución personalizables individualmente por producto y paquete desde el administrador.
- 📂 **Multi-Categorías**: Cada producto y paquete puede pertenecer a múltiples categorías simultáneamente mediante tablas puente (`product_categories`, `bundle_categories`), resolviendo conflictos de relaciones múltiples de base de datos de manera robusta.
- ⏳ **Resiliencia en Carga**: Animaciones de carga fluidas y optimizadas para evitar bucles infinitos en producción (Vercel) ante demoras o errores de conexión de base de datos.
- 👤 **Perfil del Usuario con Avatar**: Autenticación segura (email + Google) con visualización de avatar/foto de perfil en el menú desplegable del Navbar mediante un elegante marco de neón interactivo.
- 🛒 Carrito de compras con soporte para múltiples variantes del mismo producto y cupones de descuento
- 📅 Sistema de citas con calendario interactivo
- 💳 Múltiples métodos de pago (transferencia, efectivo)
- 📱 Totalmente responsive (móvil, tablet, escritorio)
- 🔔 Notificaciones en tiempo real para usuarios
- 👥 Panel de administración completo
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

### 4. Ejecutar el script SQL en Supabase

Ir al **SQL Editor** de tu proyecto en Supabase y pegar el contenido de:

```
supabase/schema.sql
```

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) 🎉

---

## 🧪 Usuarios de prueba

| Rol              | Email                   | Contraseña |
| ---------------- | ----------------------- | ---------- |
| 🛡️ Administrador | `admin@technofix.com`   | `123456`   |
| 👤 Cliente       | `cliente@technofix.com` | `123456`   |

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
├── app/          # Enrutamiento y páginas (App Router)
├── components/   # Componentes UI reutilizables
├── context/      # Proveedores de contexto globales (ej: autenticación)
├── lib/supabase/ # Clientes y funciones del SDK de Supabase
└── store/        # Estados compartidos mediante Zustand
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

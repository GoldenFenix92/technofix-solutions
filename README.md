# Technofix Solutions - Portal Web

Este es el repositorio oficial del portal web de **Technofix Solutions**, desarrollado con **Next.js** (App Router), **Supabase** para base de datos y autenticación, y **Zustand** para la gestión de estados.

---

## 🛠️ Requisitos Previos

Asegúrate de tener instalados los siguientes componentes antes de comenzar:
- **Node.js** (versión v18 o superior recomendada)
- Un proyecto activo en **Supabase**

---

## 🚀 Configuración y Ejecución Local

Sigue estos pasos para levantar el entorno de desarrollo local:

### 1. Instalar dependencias

Restaura los paquetes de Node.js ejecutando:
```bash
npm install
```

> [!IMPORTANT]
> **Error de directiva de ejecución en Windows (PowerShell):**
> Si al ejecutar `npm` obtienes el error *"cannot be loaded because running scripts is disabled on this system"*, ejecuta este comando en tu terminal de PowerShell para habilitar la ejecución de scripts locales:
> ```powershell
> Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```
> O bien, puedes correr los comandos de npm delegándolos al Símbolo del Sistema (CMD) desde PowerShell:
> ```bash
> cmd /c npm install
> ```

### 2. Configurar las variables de entorno

Copia el archivo de plantilla `.env.example` y crea un nuevo archivo llamado `.env.local` (el cual está ignorado en git para no subir credenciales):

```bash
copy .env.example .env.local
```

Abre `.env.local` y completa las credenciales de tu proyecto de Supabase:
* **`NEXT_PUBLIC_SUPABASE_URL`**: URL de tu proyecto Supabase (ej: `https://your-project.supabase.co`).
* **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**: Clave pública anónima de la sección API.
* **`SUPABASE_SERVICE_ROLE_KEY`**: Clave secreta administrativa (Service Role).

### 3. Levantar el servidor de desarrollo

Para iniciar la aplicación localmente en modo de desarrollo:
```bash
npm run dev
# o usando cmd en Windows:
cmd /c npm run dev
```

La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 📦 Scripts Disponibles

* `npm run dev`: Inicia el servidor de desarrollo local con soporte Turbopack.
* `npm run build`: Compila la aplicación Next.js y genera la versión optimizada para producción.
* `npm run start`: Inicia el servidor de producción de Next.js (requiere haber ejecutado `build` previamente).
* `npm run lint`: Ejecuta el análisis de linter y validación de sintaxis/TypeScript.

---

## 📂 Estructura del Proyecto

* `/src/app`: Enrutamiento y páginas de Next.js (App Router).
* `/src/components`: Componentes UI reutilizables.
* `/src/context`: Proveedores de contexto globales (ej: autenticación).
* `/src/lib/supabase`: Clientes y funciones del SDK de Supabase (client.ts, server.ts, service.ts).
* `/src/store`: Estados compartidos mediante Zustand.

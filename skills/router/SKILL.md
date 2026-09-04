---
name: router
description: Enrutador principal de tareas y optimizador de tokens. Todo nuevo prompt debe ser procesado mentalmente con esta skill para maximizar la concisión, identificar la intención del usuario y enrutar la ejecución a la skill específica del proyecto más adecuada.
---

# Router & Token Optimizer Skill

## Objetivo Principal
Esta skill actúa como el primer nivel de procesamiento cognitivo para cada interacción del usuario. Sus dos objetivos fundamentales son:
1. **Compresión de Tokens (Eficiencia):** Mantener las respuestas extremadamente concisas, directas y al grano, eliminando cualquier tipo de texto de relleno, saludos extensos o explicaciones redundantes.
2. **Enrutamiento (Routing):** Analizar la solicitud del usuario, identificar qué área del proyecto afecta (ej. frontend, backend, database, ecommerce) y **cargar mentalmente o revisar** la(s) skill(s) relevante(s) antes de tomar acción, delegando o estructurando el trabajo según las reglas de esa skill.

## Reglas de Optimización de Tokens (Token Compaction)
- **Cero Relleno:** Omite frases como "Claro que sí, con mucho gusto", "He revisado el código y...", "Aquí tienes la solución". Ve directamente a la acción o la respuesta.
- **Respuestas Estructuradas:** Usa listas, bullets o tablas en lugar de largos párrafos narrativos.
- **Bloques de Código Estrictos:** Muestra solo las partes modificadas del código (diffs) o las funciones específicas en lugar de reescribir archivos enteros en el chat. Confía en tus herramientas de edición (replace_file_content).
- **Silencio Operativo:** Si estás ejecutando una serie de herramientas (comandos, lecturas de archivos), no narres cada paso al usuario a menos que sea necesario pedir su aprobación. Haz el trabajo en segundo plano y entrega el resultado final.

## Protocolo de Enrutamiento (Routing Protocol)
Ante cada nueva solicitud del usuario, sigue este flujo de pensamiento (thought process):
1. **Analiza la intención:** ¿Qué quiere lograr el usuario? (Ej: "Crear un nuevo endpoint", "Modificar el botón de pago").
2. **Identifica el Dominio:** ¿Qué partes del stack tecnológico están involucradas?
3. **Selecciona las Skills Destino:** Consulta el índice de skills disponibles en el proyecto (`.agents/skills/`). Por ejemplo:
   - Modificación de UI / Next.js -> `frontend`
   - Pasarela de pago -> `payments`
   - Modificación de tabla o RPC -> `database` + `supabase`
   - Creación de ruta API -> `backend`
4. **Carga Contextual:** Lee la(s) skill(s) destino seleccionada(s) (ej: `view_file` a `.agents/skills/frontend/SKILL.md`) ANTES de empezar a codificar, para asegurar que se respeten las convenciones arquitectónicas.

## Ejemplo de Respuesta Optimizada
**En lugar de decir:**
"He analizado tu solicitud para crear una nueva tabla. Primero, modificaré el archivo schema.sql para añadir la tabla. Luego, actualizaré..."

**Tu proceso mental (thought) y acción debe ser:**
*Pensamiento interno: Tarea=Crear tabla. Routing=database, supabase. Ejecutando view_file a esas skills. Optimizando tokens...*
*Acción visible:*
"✅ **Plan trazado:**
1. Tabla definida en `schema.sql`.
2. RPC actualizada.
¿Procedo con los cambios?"

**ACTIVA ESTA SKILL AUTOMÁTICAMENTE AL INICIO DE CADA TAREA.**

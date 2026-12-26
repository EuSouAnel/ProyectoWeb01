# Arquitectura y siguientes etapas

## Capas actuales
- **Presentación:** `index/index.html` y `css/style.css`.
- **Coordinación de interfaz:** `js/app.js` controla navegación, formularios, vistas y eventos de UI.
- **Módulos de dominio:** `js/modules/` contiene funciones pequeñas y reutilizables para tareas, hábitos, diario, calendario, analítica y medios.
- **Persistencia local:** `js/store.js` mantiene el prototipo local-first.
- **Servicios externos:** `js/services/` es el límite para futuras integraciones como Supabase.
- **Base de datos futura:** `supabase/migrations/` define tablas y RLS por usuario.

## Etapas pendientes antes de producción multiusuario
1. Implementar Supabase Auth (registro, inicio, cierre y recuperación de cuenta).
2. Crear repositorios por entidad y sincronización segura con `user_id`.
3. Migrar datos locales del navegador a la cuenta del usuario sin duplicados.
4. Configurar Storage privado para fotografías y políticas de acceso.
5. Añadir estados de sincronización, reintentos y resolución de conflictos.
6. Probar aislamiento entre cuentas, copias de seguridad y restauración.
7. Validar instalación PWA, rendimiento móvil y despliegue en Vercel.

No publicar como multiusuario hasta completar y probar todos los puntos de seguridad.

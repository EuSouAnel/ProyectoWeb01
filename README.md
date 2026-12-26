# Mi pequeño universo 2027 · V8

Planner personal local-first en español. Interfaz responsive para computadora y móvil, con estética celeste, azul y turquesa.

## Requisitos
- Windows 10/11, macOS o Linux
- Node.js LTS (incluye npm)

## Ejecutar en Windows
1. Descomprime el proyecto en una carpeta nueva.
2. Abre esa carpeta en el Explorador de archivos.
3. Haz clic en la barra de dirección, escribe `cmd` y presiona Enter.
4. Ejecuta `npm install`.
5. Ejecuta `npm run dev`.
6. Abre la URL local que Vite muestra en la terminal (normalmente `http://localhost:5173/index/index.html`).

Para detener el servidor: `Ctrl + C`.

## Compilar para producción
```bash
npm install
npm run build
npm run preview
```
El sitio compilado queda en `dist/`.

## Estructura del proyecto
```text
mi-pequeno-universo-2027/
├── index/
│   └── index.html             # Documento y estructura principal
├── css/
│   └── style.css              # Estilos, componentes y responsive
├── js/
│   ├── app.js                 # Navegación, vistas y coordinación de la UI
│   ├── store.js               # Persistencia local y utilidades
│   ├── modules/
│   │   ├── analytics.js       # Cálculos de progreso
│   │   ├── calendar.js        # Cuadrícula mensual
│   │   ├── diary.js           # Entradas del diario
│   │   ├── habits.js          # Hábitos y registros diarios
│   │   ├── media.js           # Compresión de fotografías
│   │   └── tasks.js           # Tareas
│   └── services/
│       └── supabase.js        # Punto de integración de la nube (preparado)
├── assets/                    # Recursos visuales
├── supabase/
│   └── migrations/            # Esquema SQL y políticas RLS
├── docs/                      # Documentación técnica
├── .env.example               # Variables de entorno de ejemplo
├── .gitignore
├── package.json
└── vite.config.js
```

## Funciones V8
- Inicio inteligente: resumen del día, tareas, hábitos, próximos acontecimientos y accesos rápidos.
- Calendario: eventos personales, académicos, cumpleaños, festividades y feriados previstos de Bolivia 2027.
- Universidad: horario por periodo, pensum y validación de prerrequisitos.
- Notas: editor enriquecido con formato, tipografía, tamaño, color y resaltado.
- Diario: entradas por fecha, estado de ánimo y fotografía opcional comprimida.
- Hábitos, metas, galería de recuerdos y copias JSON.
- Estadísticas calculadas a partir de los datos registrados localmente.

## Datos, privacidad y sincronización
Esta V8 sigue siendo una aplicación **local-first**: los datos se guardan en `localStorage` del navegador. No hay inicio de sesión ni sincronización entre dispositivos todavía. Usa el botón de exportar copia antes de cambiar de navegador, dispositivo o versión.

GitHub almacena el código y Vercel lo publica; ninguno de los dos reemplaza una base de datos. La carpeta `supabase/` contiene migraciones preparatorias con tablas y Row Level Security. El archivo `js/services/supabase.js` define el punto de configuración, pero el cliente, autenticación, carga inicial de datos y sincronización aún deben implementarse y probarse con un proyecto Supabase real.

Cuando se configure Supabase:
1. Crear el proyecto Supabase.
2. Ejecutar en orden las migraciones SQL de `supabase/migrations/`.
3. Crear `.env.local` a partir de `.env.example` y completar URL + clave pública/anon.
4. Implementar autenticación, repositorios y migración de los datos locales por usuario.
5. Configurar el bucket privado de fotos y sus políticas de acceso.
6. Probar RLS con dos cuentas distintas antes de publicar.

Nunca colocar una `service_role` key en el frontend. La clave pública/anon solo es segura junto con políticas RLS correctas.

## Respaldo
Desde la barra superior puedes exportar o importar un archivo JSON. Mantén varias copias en un lugar seguro. Las fotografías del diario y galería se guardan localmente y pueden aumentar el tamaño del respaldo.

## Instalación como aplicación (PWA)
En el despliegue HTTPS de producción, abre el enlace desde el navegador móvil y usa la opción del navegador **Instalar aplicación** o **Añadir a pantalla de inicio**. El service worker guarda una copia básica de la interfaz para abrir el shell sin conexión; esto no sincroniza ni sustituye la copia de seguridad de tus datos.

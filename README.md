# storm-ui

Interfaz web de STORM, plataforma distribuida para entrenar y desplegar modelos de Machine Learning. Frontend en React (Vite + TypeScript); el backend vive en otro repositorio.

## Backend

[STORM](https://github.com/John31415/storm) — Backend de la plataforma: API REST, ejecución distribuida de entrenamientos, gestión de modelos y serving de inferencia.

## Requisitos

- Node.js LTS y npm
- Clúster STORM en marcha, con la API publicada en `http://127.0.0.1:8000`

## Puesta en marcha

```bash
npm install
cp .env.example .env.development
npm run dev
```

La aplicación queda en `http://localhost:5173`.

## Acceso a la API

El código llama siempre a rutas relativas `/api/...`. El servidor de desarrollo de Vite las reenvía al backend quitando el prefijo `/api`. El backend no tiene CORS configurado, así que no se debe llamar a `:8000` directamente desde el navegador. El destino se configura con `VITE_API_PROXY_TARGET` en `.env.development`.

Limitación: el proxy solo existe con `npm run dev`. Servir un `build` exige un proxy inverso o activar CORS en el backend.

## Scripts

- `npm run dev`: servidor de desarrollo
- `npm run build`: comprobación de tipos y compilación
- `npm run lint`: ESLint

## Estructura

- `src/api/`: tipos del contrato, cliente HTTP, errores, endpoints y hooks de consulta (polling)
- `src/components/`: componentes reutilizables (Button, Card, Field, StatusBadge, Toast…)
- `src/layout/`: barra lateral, barra superior y estructura
- `src/pages/`: una carpeta por pantalla (overview, datasets, jobs, models, inference, cluster)
- `src/lib/`: lógica pura (formato, algoritmos, validación, agrupación)
- `src/styles/`: design tokens y estilos

## Decisiones de diseño

- **Tolerancia a fallos:** los errores de red y los 5xx sin cuerpo JSON se tratan como «sin conexión»: se reintenta con retroceso y se conservan los datos en pantalla. Los errores con cuerpo `{error, detail}` son de negocio y no se reintentan.
- **Polling:** workers 5 s (3 s en Clúster), jobs 4 s con jobs activos y 10 s en reposo, detalle de job 2,5 s hasta que es terminal, estadísticas 5 s. Se pausa con la pestaña oculta.
- **Sin internet externo:** fuentes autoalojadas y sin CDNs.
- **Dashboard de Ray:** se desactiva poniendo `RAY_DASHBOARD_URL = null` en `src/config.ts` (Fase 2).
- **Algoritmo de un modelo:** se deduce del sufijo de su nombre.
- **Tiempos de job:** no se calcula duración con `started_at`/`finished_at` (reflejan la sincronización, no la ejecución).

## Límites conocidos

- Prueba de accesibilidad completa (teclado en todas las pantallas) y prueba offline de la app entera: pendientes.
- `503 submission_failed` y `503 model_artifact_unavailable` están implementados pero no se han provocado.
- Diseño pensado para escritorio; el modo móvil no se ha trabajado.
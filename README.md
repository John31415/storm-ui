# storm-ui

Interfaz web de STORM, plataforma distribuida para entrenar y desplegar modelos de Machine Learning. Frontend en React; el backend vive en otro repositorio.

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

El código llama siempre a rutas relativas `/api/...`. El servidor de desarrollo de Vite las reenvía al backend quitando el prefijo `/api` (por ejemplo, `/api/workers` llega como `/workers`). El backend no tiene CORS configurado, por lo que no se debe llamar a `:8000` directamente desde el navegador.

El destino del proxy se configura con `VITE_API_PROXY_TARGET` en `.env.development` (ver `.env.example`). Ese archivo no se versiona.

## Scripts

- `npm run dev`: servidor de desarrollo
- `npm run build`: comprobación de tipos y compilación
- `npm run lint`: ESLint
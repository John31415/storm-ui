# Guion de demostración

Duración orientativa: 10–12 minutos. Preparación: clúster arriba, `npm run dev`, navegador en `http://localhost:5173`, DevTools cerrado.

## Arranque del clúster (si hace falta)

```bash
docker start storm-head && sleep 10
docker start storm-worker-1 storm-worker-2 && sleep 10
docker start storm-api
```

## 1. Resumen (`/`)
Mostrar workers vivos, CPUs, jobs por estado, modelos activos y latencia de inferencia.

## 2. Datasets (`/datasets`)
Abrir el panel de detalle de un dataset. Mostrar el diálogo «Registrar dataset» y sus atajos; provocar el error «ya existe» con `auto-mpg`.

## 3. Entrenamiento (`/jobs/new`)
Elegir `spotify` + K-Means (sin target). Enseñar el JSON del resumen y lanzar. Seguir el detalle: línea de progreso, tiempo transcurrido, métricas y barras de clusters.

## 4. Reparto de carga
Lanzar varios jobs de `mlp` con el comando del apartado «Carga». Ir a `/cluster` y mostrar el reparto por worker.

## 5. Modelos (`/models`)
Expandir un grupo, abrir una versión antigua, desplegarla (rollback) y volver a la más reciente.

## 6. Inferencia (`/inference`)
- Tabular: `auto-mpg-linear_regression`, ejemplo aleatorio y latencia.
- Texto: `ag-news-tfidf_logreg` con un titular.
- Imagen: `digits-mlp`, dibujar un dígito.
- Mostrar historial y estadísticas.

## 7. Tolerancia a fallos (`/cluster`)

Caída de un worker:
```bash
docker stop storm-worker-1
# esperar el evento «pasó a DEAD»
docker start storm-worker-1
```

Caída de la API (con `/jobs` abierto):
```bash
docker stop storm-api
# «Sin conexión con la API»; los datos siguen visibles
docker start storm-api
# vuelve solo a «Conectado» (hasta ~30 s por el retroceso)
```

## Carga

```bash
for i in 1 2 3 4; do
  curl -s -X POST http://127.0.0.1:8000/jobs -H 'Content-Type: application/json' \
    -d '{"dataset_id":"<ID_DIGITS>","algorithm":"mlp","target":"label"}' > /dev/null
done
```

Sustituir `<ID_DIGITS>` por el id de `digits` (`curl -s http://127.0.0.1:8000/datasets`).

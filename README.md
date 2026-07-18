# Tablero Bodega — FORTALEZA_APEX

Tablero de despacho de órdenes **no-Full** de Mercado Libre para bodega.
Muestra las órdenes pendientes de despacho (leídas del workflow de n8n vía Google Sheets),
con imagen del producto, hora límite de corte, estado de la guía y botón de impresión.

## Cómo funciona

- **Datos**: `GET /api/ordenes` → hace fetch al webhook n8n `/webhook/bodega-datos`,
  que lee la pestaña "Hoy" de la Google Sheet de bodega y devuelve las órdenes en JSON.
- **Refrescar**: `POST /api/refrescar` → dispara el webhook n8n `/webhook/despacho-bodega-refrescar`
  (recalcula desde la API de Mercado Libre, ~40s) y luego re-consulta hasta que hay datos nuevos.
- **Imprimir**: `window.print()` con CSS `@media print` (una columna, modo claro forzado).

Toda la lógica de negocio y los secretos (token ML, credenciales de Google) viven en n8n.
El tablero no maneja ningún secreto.

## Configuración

Variable de entorno opcional (default apunta a la instancia de Railway):

- `N8N_BASE` — base URL de la instancia n8n. Default:
  `https://n8n-ml-produccion-production.up.railway.app`

## Desarrollo

```bash
npm install
npm run dev
```

## Deploy

Conectado a Vercel. Cada push a `main` despliega automáticamente.

## Pendiente (fase 2)

- Botón de impresión de guía térmica (ZPL desde ML → QZ Tray a la impresora Ribetec USB).

export const dynamic = 'force-dynamic';

const N8N_BASE =
  process.env.N8N_BASE || 'https://n8n-ml-produccion-production.up.railway.app';

export async function POST() {
  try {
    await fetch(`${N8N_BASE}/webhook/despacho-bodega-refrescar`, {
      cache: 'no-store',
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 502 });
  }
}

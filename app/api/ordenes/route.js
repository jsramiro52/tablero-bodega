export const dynamic = 'force-dynamic';

const N8N_BASE =
  process.env.N8N_BASE || 'https://n8n-ml-produccion-production.up.railway.app';

export async function GET() {
  try {
    const r = await fetch(`${N8N_BASE}/webhook/bodega-datos`, {
      cache: 'no-store',
    });
    if (!r.ok) {
      return Response.json(
        { ordenes: [], total: 0, generado: '', error: `n8n ${r.status}` },
        { status: 502 },
      );
    }
    const data = await r.json();
    return Response.json({
      ordenes: Array.isArray(data.ordenes) ? data.ordenes : [],
      total: data.total || 0,
      generado: data.generado || '',
    });
  } catch (e) {
    return Response.json(
      { ordenes: [], total: 0, generado: '', error: String(e) },
      { status: 502 },
    );
  }
}

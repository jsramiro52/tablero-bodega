'use client';

import { useCallback, useEffect, useState } from 'react';

function fmtLimite(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function fmtGen(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
}

function estadoBadge(estado) {
  if (estado === 'printed') return { cls: 'guia-ok', txt: '✓ Guía impresa' };
  if (estado === 'ready_to_print') return { cls: 'guia-falta', txt: 'Falta imprimir guía' };
  if (estado === 'ready_for_dropoff') return { cls: 'guia-otro', txt: 'Lista para entregar' };
  return { cls: 'guia-otro', txt: estado || '—' };
}

const IconRefresh = ({ spin }) => (
  <svg className={spin ? 'spin' : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

const IconPrint = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 14h12v8H6z" />
  </svg>
);

export default function Page() {
  const [ordenes, setOrdenes] = useState([]);
  const [generado, setGenerado] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const r = await fetch('/api/ordenes', { cache: 'no-store' });
      const d = await r.json();
      setOrdenes(Array.isArray(d.ordenes) ? d.ordenes : []);
      setGenerado(d.generado || '');
      setError(d.error ? 'No se pudieron cargar los datos de n8n.' : '');
    } catch (e) {
      setError('No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const refrescar = useCallback(async () => {
    setRefreshing(true);
    let prevGen = generado;
    try {
      await fetch('/api/refrescar', { method: 'POST' });
    } catch {}
    const start = Date.now();
    let done = false;
    while (!done && Date.now() - start < 75000) {
      await new Promise((res) => setTimeout(res, 5000));
      try {
        const r = await fetch('/api/ordenes', { cache: 'no-store' });
        const d = await r.json();
        if ((d.generado || '') !== prevGen) {
          setOrdenes(Array.isArray(d.ordenes) ? d.ordenes : []);
          setGenerado(d.generado || '');
          setError('');
          done = true;
        }
      } catch {}
    }
    if (!done) await cargar();
    setRefreshing(false);
  }, [generado, cargar]);

  const conLimite = ordenes.filter((o) => o.hora_limite && !isNaN(new Date(o.hora_limite)));
  let proximo = null;
  for (const o of conLimite) {
    if (!proximo || new Date(o.hora_limite) < new Date(proximo.hora_limite)) proximo = o;
  }

  return (
    <div className="wrap">
      <header className="bar">
        <div className="titles">
          <h1>Despacho de hoy — no Full</h1>
          <div className="sub">
            {generado ? `Actualizado ${fmtGen(generado)}` : loading ? 'Cargando…' : 'Sin datos'}
          </div>
        </div>
        <div className="tools">
          {proximo && (
            <div className="next-cutoff">
              <span className="lbl">Próximo corte</span>
              <div>
                <div className="time">
                  {new Date(proximo.hora_limite).toLocaleTimeString('es-MX', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
                <div className="day">
                  {new Date(proximo.hora_limite).toLocaleDateString('es-MX', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
              </div>
            </div>
          )}
          <button className="btn ghost" onClick={refrescar} disabled={refreshing}>
            <IconRefresh spin={refreshing} />
            {refreshing ? 'Actualizando…' : 'Actualizar'}
          </button>
          <button className="btn" onClick={() => window.print()}>
            <IconPrint />
            Imprimir
          </button>
        </div>
      </header>

      <div className="count-row">
        <strong>{ordenes.length}</strong>
        <span>pedidos pendientes de despacho</span>
      </div>

      {loading ? (
        <div className="state-msg">Cargando órdenes…</div>
      ) : error ? (
        <div className="state-msg err">{error} Revisa que la conexión de Google en n8n siga activa.</div>
      ) : ordenes.length === 0 ? (
        <div className="state-msg">No hay pedidos pendientes de despacho ahora mismo. 🎉</div>
      ) : (
        <div className="grid">
          {ordenes.map((o) => {
            const badge = estadoBadge(o.estado);
            const paraDespues = (o.nota_urgencia || '').toLowerCase().includes('despu');
            const done = o.estado === 'printed';
            const esPack = !!o.es_pack;
            const pedidos = Array.isArray(o.pedidos) && o.pedidos.length ? o.pedidos : [o.orden];
            const imagenes =
              Array.isArray(o.imagenes) && o.imagenes.length
                ? o.imagenes
                : o.imagen
                ? [o.imagen]
                : [];
            return (
              <article className={`ticket${done ? ' done' : ''}${esPack ? ' pack' : ''}`} key={o.orden}>
                {esPack && (
                  <div className="pack-banner">
                    📦 UNA SOLA CAJA — {pedidos.length} pedidos juntos
                  </div>
                )}
                {imagenes.length > 1 ? (
                  <div className="thumb-stack">
                    {imagenes.map((src, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        className="thumb-mini"
                        src={src}
                        alt=""
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.opacity = 0.15;
                        }}
                      />
                    ))}
                  </div>
                ) : imagenes.length === 1 ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    className="thumb"
                    src={imagenes[0]}
                    alt={o.producto}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.opacity = 0.15;
                    }}
                  />
                ) : (
                  <div className="thumb empty">📦</div>
                )}
                <div className="info">
                  <div className="order-row">
                    <span className="order-id">
                      {esPack ? pedidos.map((p) => `#${p}`).join('  +  ') : `#${o.orden}`}
                    </span>
                    <div className="badges">
                      <span className={`stamp ${badge.cls}`}>{badge.txt}</span>
                      <span className={`stamp ${paraDespues ? 'later' : 'hoy'}`}>
                        {paraDespues ? 'Para después' : 'Vence hoy'}
                      </span>
                    </div>
                  </div>
                  <p className="client">{o.cliente}</p>
                  <p className="city">{o.ciudad}</p>
                  <div className="product-list">
                    {o.producto
                      .split('\n')
                      .filter(Boolean)
                      .map((linea, i) => (
                        <p className="product-line" key={i}>
                          {linea}
                        </p>
                      ))}
                  </div>
                  <div className="meta">
                    <span>
                      Piezas: <b>{o.cantidad}</b>
                    </span>
                    <span>
                      Corte: <b>{fmtLimite(o.hora_limite)}</b>
                    </span>
                    <span>
                      Guía: <b>{o.tracking || '—'}</b>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { api } from './api';
import { API_ENDPOINTS, Config } from '../constants/Config';

const BASE = API_ENDPOINTS.DEVOLUCIONES;

// Módulo Devoluciones/Reposiciones — api-app completa los datos con Profit y
// reenvía a webdevoluciones (la API key nunca sale del servidor).
export const DevolucionesService = {
  buscarClientes: (q) => api.get(`${BASE}/clientes?q=${encodeURIComponent(q)}`),

  // Todo lo facturado al cliente en el último año, agrupado por artículo; cada
  // factura con su cupo (disponible = facturado − ya devuelto).
  articulosCliente: (coCli) => api.get(`${BASE}/clientes/${encodeURIComponent(coCli)}/articulos`),

  // Una factura puntual -> { cliente, fact_num, items } (misma forma que articulosCliente).
  factura: (factNum) => api.get(`${BASE}/facturas/${encodeURIComponent(factNum)}`),

  // Foto del empaque (base64) -> lo que se lee: { texto_leido, nombre_comercial,
  // principio_activo, laboratorio, concentracion, codigo_barras } (Qwen-VL en GDX).
  ocrArticulo: (imagen) => api.post(`${BASE}/ocr`, { imagen }, { timeout: 60000 }),

  // Novedades "En proceso" agrupadas por vendedor (enviado_por), consultadas directo a
  // webdevoluciones sin pasar por api-app: { estado, total, vendedores: [{ vendedor, total, novedades[] }] }.
  enCurso: async (vendedor) => {
    if (!Config.WEBDEVOLUCIONES_API_KEY) throw new Error('Falta WEBDEVOLUCIONES_API_KEY en la app');
    const novedades = [];
    for (let pagina = 1; pagina <= 10; pagina++) {
      const qs = `estado=${encodeURIComponent('En proceso')}&por_pagina=200&page=${pagina}`;
      const r = await fetch(`${Config.WEBDEVOLUCIONES_URL}/api/external/v1/novedades?${qs}`, {
        headers: { Accept: 'application/json', 'X-Api-Key': Config.WEBDEVOLUCIONES_API_KEY },
      });
      if (!r.ok) throw new Error(`webdevoluciones respondió ${r.status}`);
      const cuerpo = await r.json();
      novedades.push(...(cuerpo.data || []));
      if (pagina >= (cuerpo.meta?.ultima_pagina || 1)) break;
    }
    const grupos = new Map();
    for (const n of novedades) {
      const nombre = (n.enviado_por || '').trim() || 'Sin vendedor';
      if (vendedor && nombre.toLowerCase() !== vendedor.trim().toLowerCase()) continue;
      if (!grupos.has(nombre)) grupos.set(nombre, []);
      grupos.get(nombre).push(n);
    }
    const vendedores = [...grupos.entries()]
      .map(([nombre, lista]) => ({ vendedor: nombre, total: lista.length, novedades: lista }))
      .sort((a, b) => b.total - a.total || a.vendedor.localeCompare(b.vendedor));
    return { estado: 'En proceso', total: vendedores.reduce((x, v) => x + v.total, 0), vendedores };
  },

  // Las fotos van en base64: timeout más largo que el default.
  crear: (novedad) => api.post(BASE, novedad, { timeout: 120000 }),
};

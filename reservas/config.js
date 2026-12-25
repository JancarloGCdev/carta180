// Datos del negocio y de las reservas. Todo lo que se cambia sin tocar el resto está aquí.
export const CONFIG = {
  whatsapp: '573116313624',      // el que publican en su perfil de Instagram
  porMesa: 4,                    // puestos por mesa (según el video)
  // Reservas de EJEMPLO. Cuando haya base de datos, poner ejemplo:false y llenar "reservadas".
  // Nunca poner aquí nombres ni textos de otros clientes: solo mesa, cuántos son y qué montaje pidieron.
  ejemplo: true,
  reservadas: {},                // { '2026-12-31': { '19:00': [{ mesa: 2, personas: 4, ocasion: 'cumple' }, { mesa: 4, personas: 2 }] } }
};
// las otras reservas a esa hora: [{ mesa, personas, ocasion? }]
export function reservas(fecha, hora, mesas) {
  if (!CONFIG.ejemplo) return CONFIG.reservadas[fecha]?.[hora] || [];
  let h = 7; for (const c of fecha + hora.slice(0, 2)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = mesas[h % mesas.length], b = mesas[(h >>> 5) % mesas.length]; let k = Math.imul(h ^ h >>> 15, 2654435761); k = (k ^ k >>> 13) >>> 0; const oc = ['cumple', 'grado', 'comunion', 'bautizo'][k % 4];
  return [...new Set(h % 3 ? [a, b] : [a])].map((mesa, i) => ({ mesa, personas: 4 - (k >>> (8 + i * 3)) % 3, ...(i === 0 && (k >>> 4) % 4 ? { ocasion: oc } : {}) }));
}

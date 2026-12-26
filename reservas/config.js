// Datos del negocio y de las reservas. Todo lo que se cambia sin tocar el resto está aquí.
export const CONFIG = {
  whatsapp: '',                  // vacío: WhatsApp se abre con el mensaje listo y quien lo envía elige a quién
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
  const az = () => { h = Math.imul(h ^ h >>> 15, 2654435761) >>> 0; h = (h ^ h >>> 13) >>> 0; return h; }, l = [...mesas], n = 4 + az() % 4; // entre 4 y 7 mesas ocupadas
  return Array.from({ length: Math.min(n, l.length - 1) }, (_, i) => ({ mesa: l.splice(az() % l.length, 1)[0], personas: 2 + az() % 3, ...(i < 2 && az() % 4 ? { ocasion: ['cumple', 'grado', 'comunion', 'bautizo'][az() % 4] } : {}) }));
}

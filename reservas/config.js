// Datos del negocio y de las reservas. Todo lo que se cambia sin tocar el resto está aquí.
export const CONFIG = {
  whatsapp: '573116313624',      // el que publican en su perfil de Instagram
  porMesa: 4,                    // puestos por mesa (según el video)
  // Disponibilidad de EJEMPLO. Cuando haya base de datos, poner ejemplo:false y llenar "reservadas".
  ejemplo: true,
  reservadas: {},                // { '2026-12-31': { '19:00': [2, 4] } }
};
export function ocupadas(fecha, hora, mesas) {
  if (!CONFIG.ejemplo) return CONFIG.reservadas[fecha]?.[hora] || [];
  let h = 7; for (const c of fecha + hora.slice(0, 2)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = mesas[h % mesas.length], b = mesas[(h >>> 5) % mesas.length]; return [...new Set(h % 3 ? [a, b] : [a])];
}

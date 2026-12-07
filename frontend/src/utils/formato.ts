// Formatos compartidos por todas las pantallas, para que fechas y estados se vean igual en todo el sitio.

const LOCALE = 'es-HN';

/** Fecha corta: 7/12/2026 */
export const fecha = (valor: string | Date): string =>
  new Date(valor).toLocaleDateString(LOCALE, { day: 'numeric', month: 'numeric', year: 'numeric' });

/** Fecha y hora: 7 dic 2026, 6:59 p. m. */
export const fechaHora = (valor: string | Date): string =>
  new Date(valor).toLocaleString(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });

/** Mes de un reporte ("2026-07") con nombre: "julio de 2026" */
export const nombreMes = (mes: string): string => {
  const d = new Date(`${mes}-01T12:00:00`);
  return Number.isNaN(d.getTime()) ? mes : d.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' });
};

// Nombre legible de los estados que la API guarda con su nombre interno (en_revision, aprobado...)
const NOMBRES_ESTADO: Record<string, string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  enviada: 'Enviada',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
  nueva: 'Nueva',
  revisada: 'Revisada',
  aprobado: 'Aprobado',
  rechazado: 'Rechazado',
  admin: 'Administrador',
  cliente: 'Cliente',
};

/** "en_revision" -> "En revisión". Los estados de proyecto ya vienen legibles y se dejan igual. */
export const nombreEstado = (estado: string): string => NOMBRES_ESTADO[estado] ?? estado;

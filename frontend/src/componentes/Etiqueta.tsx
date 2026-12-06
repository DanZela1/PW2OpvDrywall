// Estado con color: verde (bien), rojo (rechazado), ámbar (pendiente), azul (en proceso).
type Tono = 'ok' | 'mal' | 'aviso' | 'info' | '';

const TONOS: Record<string, Tono> = {
  pendiente: 'aviso',
  nueva: 'aviso',
  'Cotización enviada': 'aviso',
  en_revision: 'info',
  enviada: 'info',
  revisada: 'info',
  'En ejecución': 'info',
  admin: 'info',
  aceptada: 'ok',
  aprobado: 'ok',
  Finalizado: 'ok',
  rechazada: 'mal',
  rechazado: 'mal',
};

export default function Etiqueta({ valor }: { valor: string }) {
  return <span className={`etiqueta ${TONOS[valor] ?? ''}`}>{valor.replace('_', ' ')}</span>;
}

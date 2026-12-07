import { nombreEstado } from '../utils/formato';

// Estado con color: verde (bien), rojo (rechazado), ámbar (pendiente), azul (en proceso).
type Tono = 'ok' | 'mal' | 'aviso' | 'info' | '';

const TONOS: Record<string, Tono> = {
  pendiente: 'aviso',
  nueva: 'aviso',
  'Cotización enviada': 'aviso',
  en_revision: 'info',
  enviada: 'info',
  revisada: 'info',
  'Cotización aceptada': 'info',
  'En ejecución': 'info',
  admin: 'info',
  aceptada: 'ok',
  aprobado: 'ok',
  Finalizado: 'ok',
  rechazada: 'mal',
  rechazado: 'mal',
};

// Muestra el nombre legible del estado ("en_revision" -> "En revisión")
export default function Etiqueta({ valor }: { valor: string }) {
  return <span className={`etiqueta ${TONOS[valor] ?? ''}`}>{nombreEstado(valor)}</span>;
}

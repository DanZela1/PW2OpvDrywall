// Indicador de carga: se muestra mientras la pantalla espera la respuesta de la API.
export default function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return <p className="cargando" role="status" aria-live="polite">{texto}</p>;
}

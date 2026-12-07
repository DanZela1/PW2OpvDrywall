import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** true mientras se espera la respuesta de la API: el botón se desactiva y muestra `textoCargando` */
  cargando: boolean;
  textoCargando?: string;
}

// Botón de envío de los formularios: evita doble envío y muestra que la petición está en curso
export default function BotonEnviar({ cargando, textoCargando = 'Guardando…', disabled, children, ...resto }: Props) {
  return (
    <button type="submit" disabled={cargando || disabled} aria-busy={cargando} {...resto}>
      {cargando ? textoCargando : children}
    </button>
  );
}

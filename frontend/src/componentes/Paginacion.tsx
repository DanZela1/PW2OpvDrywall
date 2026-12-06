// Botones Anterior / Siguiente para los listados de la API ({ total, pagina, limite, datos }).
interface Props {
  pagina: number;
  total: number;
  limite: number;
  etiqueta: string; // por ejemplo "clientes"
  onCambiar: (pagina: number) => void;
}

export default function Paginacion({ pagina, total, limite, etiqueta, onCambiar }: Props) {
  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  return (
    <nav className="paginacion" aria-label={`Paginación de ${etiqueta}`}>
      <span>Página {pagina} de {totalPaginas} ({total} {etiqueta})</span>
      <span>
        <button type="button" className="secundario" disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)}>Anterior</button>{' '}
        <button type="button" className="secundario" disabled={pagina >= totalPaginas} onClick={() => onCambiar(pagina + 1)}>Siguiente</button>
      </span>
    </nav>
  );
}

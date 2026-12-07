import { useState } from 'react';
import { urlArchivo } from '../../servicios/archivos';
import { usarLista } from '../../hooks/usarLista';
import Mensajes from '../../componentes/Mensajes';

// Campos de cada foto que devuelve GET /fotos-galeria (el público solo recibe las activas)
interface Foto {
  id: number;
  titulo: string;
  descripcion: string | null;
  imagen: string;
  categoria?: { id: number; nombre: string } | null;
}

interface Categoria {
  id: number;
  nombre: string;
}

// Las clases (gallery, contener, grids, rows, cols, pic) son las de _galeria.less y _responsive.less
export default function Fotos() {
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const { datos: categorias } = usarLista<Categoria>('/categorias-galeria', { limite: 50 });
  const { datos: fotos, cargando, error } = usarLista<Foto>('/fotos-galeria', {
    limite: 50,
    ...(categoriaId && { categoriaId }),
  });

  return (
    <section className="gallery">
      <h1 className="titulo-pagina">Galería de proyectos</h1>
      <p className="subtitulo-pagina">Algunos de los trabajos que ha realizado nuestro equipo.</p>

      {categorias.length > 0 && (
        <div className="filtros-galeria" role="group" aria-label="Filtrar por categoría">
          <button type="button" className={categoriaId === null ? 'activo' : ''} onClick={() => setCategoriaId(null)}>
            Todas
          </button>
          {categorias.map((c) => (
            <button
              key={c.id}
              type="button"
              className={categoriaId === c.id ? 'activo' : ''}
              onClick={() => setCategoriaId(c.id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center' }}>
        {cargando && <p>Cargando fotos...</p>}
        <Mensajes error={error} />
        {!cargando && !error && fotos.length === 0 && (
          <p>{categoriaId ? 'Todavía no hay fotos en esta categoría.' : 'Todavía no hay fotos publicadas.'}</p>
        )}
      </div>

      <div className="contener">
        <div className="grids">
          <div className="rows">
            {fotos.map((f) => (
              <div key={f.id} className="cols">
                <figure className="pic">
                  <img src={urlArchivo(f.imagen)} alt={f.titulo} loading="lazy" />
                  <figcaption>
                    <strong>{f.titulo}</strong>
                    {f.descripcion && <span>{f.descripcion}</span>}
                    {f.categoria && <small>{f.categoria.nombre}</small>}
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

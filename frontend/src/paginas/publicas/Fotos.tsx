import { urlArchivo } from '../../api/archivos';
import { usarLista } from '../../api/usarLista';
import Mensajes from '../../componentes/Mensajes';

// Campos de cada foto que devuelve GET /fotos-galeria (el público solo recibe las activas)
interface Foto {
  id: number;
  titulo: string;
  descripcion: string | null;
  imagen: string;
}

// Las clases (gallery, contener, grids, rows, cols, pic) son las de _galeria.less y _responsive.less
export default function Fotos() {
  const { datos: fotos, cargando, error } = usarLista<Foto>('/fotos-galeria', { limite: 50 });

  return (
    <section className="gallery">
      <div style={{ textAlign: 'center' }}>
        {cargando && <p>Cargando fotos...</p>}
        <Mensajes error={error} />
        {!cargando && !error && fotos.length === 0 && <p>Todavía no hay fotos publicadas.</p>}
      </div>

      <div className="contener">
        <div className="grids">
          <div className="rows">
            {fotos.map((f) => (
              <div key={f.id} className="cols">
                <div className="pic">
                  <img src={urlArchivo(f.imagen)} alt={f.titulo} title={f.descripcion ?? f.titulo} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
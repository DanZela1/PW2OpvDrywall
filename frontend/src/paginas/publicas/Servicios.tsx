import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { urlArchivo } from '../../servicios/archivos';
import { usarLista } from '../../hooks/usarLista';
import Mensajes from '../../componentes/Mensajes';

// Campos de cada servicio que devuelve GET /servicios (imagen es la ruta pública del archivo, o null)
interface Servicio {
  id: number;
  nombre: string;
  descripcion: string;
  imagen: string | null;
}

export default function Servicios() {
  const { datos, cargando, error } = usarLista<Servicio>('/servicios', { activo: true, limite: 50 });

  // _programas.less espera la clase "body-np" en <body>, como en el sitio estático
  useEffect(() => {
    document.body.classList.add('body-np');
    return () => document.body.classList.remove('body-np');
  }, []);

  // La API entrega primero los más nuevos; se muestran en el orden en que se crearon
  const servicios = [...datos].sort((a, b) => a.id - b.id);

  return (
    <>
      <section className="caja-np">
        <h1 className="h1-np">Nuestros servicios</h1>
      </section>

      <section className="t-contenedor">
        <div style={{ textAlign: 'center' }}>
          {cargando && <p>Cargando servicios...</p>}
          <Mensajes error={error} />
          {!cargando && !error && servicios.length === 0 && <p>Todavía no hay servicios publicados.</p>}
        </div>

        <div className="carta-holder grid">
          <div className="row">
            {servicios.map((t) => {
              const foto = t.imagen ? urlArchivo(t.imagen) : null;
              return (
                <div key={t.id} className="col-12 col-m-6 col-l-4 mb-4">
                  <div className="carta">
                    <div className="card-top">
                      {foto ? (
                        <img src={foto} alt={t.nombre} />
                      ) : (
                        // Servicio sin imagen cargada
                        <div
                          style={{
                            height: 200, background: '#e5e7ea', color: '#555',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          Sin imagen
                        </div>
                      )}
                    </div>
                    <div className="card-middle">
                      <strong>{t.nombre}</strong>
                      <div className="c-descripcion">{t.descripcion}</div>
                    </div>
                    <div className="card-bottom">
                      <Link to={`/cotizar?servicio=${encodeURIComponent(t.nombre)}`}>Solicitar cotización →</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
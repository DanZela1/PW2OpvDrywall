
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { api } from '../../api/cliente';
import './Cuenta.less';

interface Cotizacion {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  tipoServicio: string;
  ubicacion: string;
  descripcion: string;
  estado: 'pendiente' | 'en_revision' | 'enviada' | 'aceptada' | 'rechazada';
  subtotal: number | null;
  impuesto: number | null;
  total: number | null;
  usuarioId?: number | null;
  clienteId?: number | null;
}

const nombresEstados: Record<Cotizacion['estado'], string> = {
  pendiente: 'Pendiente',
  en_revision: 'En revisión',
  enviada: 'Enviada',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
};

export default function MisCotizaciones() {
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    const obtenerCotizaciones = async () => {
      try {
        const respuesta = await api.get<Cotizacion[]>('/cotizaciones/mias');

        if (activo) {
          setCotizaciones(respuesta.data);
        }
      } catch (err) {
        if (activo) {
          if (axios.isAxiosError(err)) {
            setError(
              err.response?.data?.mensaje ||
              err.response?.data?.error ||
              'No se pudieron cargar las cotizaciones.'
            );
          } else {
            setError('Ocurrió un error inesperado.');
          }
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    obtenerCotizaciones();

    return () => {
      activo = false;
    };
  }, []);

  const mostrarMonto = (monto: number | null) => {
    if (monto === null) {
      return 'Pendiente de cálculo';
    }

    return `L ${Number(monto).toFixed(2)}`;
  };

  return (
    <section className="cuenta-cotizaciones">
      <div className="cuenta-cotizaciones__contenedor">

        <div className="cuenta-cotizaciones__encabezado">
          <h1>Mis cotizaciones</h1>
          <p>
            Consulta el estado y los detalles de las
            cotizaciones asociadas a tu cuenta.
          </p>
        </div>

        {cargando ? (
          <div className="cuenta-cotizaciones__vacio">
            <p role="status">Cargando mis cotizaciones...</p>
          </div>
        ) : error ? (
          <p className="cuenta-auth__error" role="alert">
            {error}
          </p>
        ) : cotizaciones.length === 0 ? (
          <div className="cuenta-cotizaciones__vacio">
            <h2>No tienes cotizaciones registradas</h2>
            <p>
              Todavía no hay solicitudes de cotización
              asociadas a tu cuenta.
            </p>

            <Link
              to="/cotizar"
              className="cuenta-cotizaciones__boton"
            >
              Solicitar una cotización
            </Link>
          </div>
        ) : (
          <div className="cuenta-cotizaciones__lista">
            {cotizaciones.map((cotizacion) => (
              <article
                key={cotizacion.id}
                className="cuenta-cotizaciones__tarjeta"
              >
                <div className="cuenta-cotizaciones__tarjeta-encabezado">
                  <div>
                    <h2>Cotización #{cotizacion.id}</h2>
                    <p>{cotizacion.tipoServicio}</p>
                  </div>

                  <span
                    className={`cuenta-cotizaciones__estado cuenta-cotizaciones__estado--${cotizacion.estado}`}
                  >
                    {nombresEstados[cotizacion.estado]}
                  </span>
                </div>

                <div className="cuenta-cotizaciones__datos">
                  <div className="cuenta-cotizaciones__dato">
                    <span>Ubicación</span>
                    <strong>{cotizacion.ubicacion}</strong>
                  </div>

                  <div className="cuenta-cotizaciones__dato">
                    <span>Subtotal</span>
                    <strong>{mostrarMonto(cotizacion.subtotal)}</strong>
                  </div>

                  <div className="cuenta-cotizaciones__dato">
                    <span>Impuesto</span>
                    <strong>{mostrarMonto(cotizacion.impuesto)}</strong>
                  </div>

                  <div className="cuenta-cotizaciones__dato">
                    <span>Total</span>
                    <strong>{mostrarMonto(cotizacion.total)}</strong>
                  </div>
                </div>

                <div className="cuenta-cotizaciones__descripcion">
                  <h3>Descripción del proyecto</h3>
                  <p>{cotizacion.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

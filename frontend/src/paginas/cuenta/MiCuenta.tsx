
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { api } from '../../api/cliente';
import './Cuenta.less';

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'admin' | 'cliente';
}

export default function MiCuenta() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    const obtenerUsuario = async () => {
      try {
        const respuesta = await api.get<Usuario>('/auth/me');

        if (activo) {
          setUsuario(respuesta.data);
        }
      } catch (err) {
        if (activo) {
          if (axios.isAxiosError(err)) {
            setError(
              err.response?.data?.mensaje ||
              err.response?.data?.error ||
              'No se pudieron obtener los datos del usuario.'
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

    obtenerUsuario();

    return () => {
      activo = false;
    };
  }, []);

  return (
    <section className="cuenta-perfil">
      <div className="cuenta-perfil__contenedor">
        <div className="cuenta-perfil__encabezado">
          <h1>Mi cuenta</h1>
          <p>Consulta la información asociada a tu cuenta de OPV Drywall.</p>
        </div>

        {cargando ? (
          <p className="cuenta-perfil__mensaje" role="status">
            Cargando información de la cuenta...
          </p>
        ) : error ? (
          <p className="cuenta-auth__error" role="alert">
            {error}
          </p>
        ) : !usuario ? (
          <p className="cuenta-perfil__mensaje">
            No se encontró información del usuario.
          </p>
        ) : (
          <div className="cuenta-perfil__tarjeta">
            <div className="cuenta-perfil__tarjeta-titulo">
              <h2>Información personal</h2>
              <p>Datos registrados en tu cuenta</p>
            </div>

            <div className="cuenta-perfil__datos">
              <div className="cuenta-perfil__dato">
                <span>Nombre completo</span>
                <strong>{usuario.nombre}</strong>
              </div>

              <div className="cuenta-perfil__dato">
                <span>Correo electrónico</span>
                <strong>{usuario.correo}</strong>
              </div>

              <div className="cuenta-perfil__dato">
                <span>Tipo de cuenta</span>
                <strong>
                  {usuario.rol === 'cliente'
                    ? 'Cliente'
                    : 'Administrador'}
                </strong>
              </div>
            </div>

            <Link
              to="/cuenta/cotizaciones"
              className="cuenta-perfil__boton"
            >
              Ver mis cotizaciones
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

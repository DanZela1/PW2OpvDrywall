
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { api } from '../../api/cliente';
import './Cuenta.less';

export default function OlvidePassword() {
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const recuperarPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    setCargando(true);

    try {
      const respuesta = await api.post<{ mensaje: string }>(
        '/auth/olvide-password',
        { correo }
      );

      setMensaje(respuesta.data.mensaje);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.mensaje ||
          err.response?.data?.error ||
          'No se pudo procesar la solicitud.'
        );
      } else {
        setError('Ocurrió un error inesperado.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="cuenta-auth">
      <div className="cuenta-auth__tarjeta">
        <h1 className="cuenta-auth__titulo">
          Recuperar contraseña
        </h1>

        <p className="cuenta-auth__descripcion">
          Ingresa el correo electrónico asociado a tu cuenta
          y te enviaremos un enlace para restablecer tu contraseña.
        </p>

        <form
          className="cuenta-auth__formulario"
          onSubmit={recuperarPassword}
        >
          <div className="cuenta-auth__campo">
            <label htmlFor="correo">
              Correo electrónico
            </label>

            <input
              id="correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="ejemplo@correo.com"
              required
              autoComplete="email"
            />
          </div>

          {error && (
            <p className="cuenta-auth__error" role="alert">
              {error}
            </p>
          )}

          {mensaje && (
            <p className="cuenta-auth__exito" role="status">
              {mensaje}
            </p>
          )}

          <button
            className="cuenta-auth__boton"
            type="submit"
            disabled={cargando}
          >
            {cargando ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>

        <p className="cuenta-auth__pie">
          <Link
            to="/login"
            className="cuenta-auth__enlace"
          >
            Volver a iniciar sesión
          </Link>
        </p>
      </div>
    </section>
  );
}

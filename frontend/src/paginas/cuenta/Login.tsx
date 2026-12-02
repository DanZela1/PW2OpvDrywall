
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { api } from '../../api/cliente';
import './Cuenta.less';

interface RespuestaLogin {
  token: string;
  tipo: string;
  expiraEn: string;
  usuario: {
    id: number;
    nombre: string;
    correo: string;
    rol: 'admin' | 'cliente';
  };
}

export default function Login() {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await api.post<RespuestaLogin>('/auth/login', {
        correo,
        password,
      });

      sessionStorage.setItem('token', respuesta.data.token);
      sessionStorage.setItem(
        'usuario',
        JSON.stringify(respuesta.data.usuario)
      );

      if (respuesta.data.usuario.rol === 'admin') {
        navigate('/admin');
      } else {
        navigate('/cuenta');
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
          'No se pudo iniciar sesión. Verifica tus datos.'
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
          Iniciar sesión
        </h1>

        <p className="cuenta-auth__descripcion">
          Bienvenido a OPV Drywall.
          Ingresa tus datos para acceder a tu cuenta.
        </p>

        <form
          className="cuenta-auth__formulario"
          onSubmit={iniciarSesion}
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

          <div className="cuenta-auth__campo">
            <label htmlFor="password">
              Contraseña
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              required
              autoComplete="current-password"
            />
          </div>

          <Link
            to="/olvide-password"
            className="cuenta-auth__recuperar"
          >
            ¿Olvidaste tu contraseña?
          </Link>

          {error && (
            <p className="cuenta-auth__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="cuenta-auth__boton"
            type="submit"
            disabled={cargando}
          >
            {cargando ? 'Iniciando sesión...' : 'Ingresar'}
          </button>
        </form>

        <p className="cuenta-auth__pie">
          ¿No tienes una cuenta?{' '}
          <Link
            to="/registro"
            className="cuenta-auth__enlace"
          >
            Regístrate aquí
          </Link>
        </p>
      </div>
    </section>
  );
}

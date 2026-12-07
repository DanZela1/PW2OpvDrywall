
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../servicios/cliente';
import { mensajeError } from '../../servicios/errores';
import { guardarSesion } from '../../servicios/sesion';
import type { UsuarioSesion } from '../../tipos';
import './Cuenta.less';

interface RespuestaLogin {
  token: string;
  tipo: string;
  expiraEn: string;
  usuario: UsuarioSesion;
}

// Datos que pueden llegar desde otra pantalla: aviso de "cuenta creada" (Registro), correo ya escrito
// y la pantalla protegida a la que se quería entrar (RutaProtegida), para volver a ella después de iniciar sesión.
interface EstadoNavegacion {
  aviso?: string;
  correo?: string;
  desde?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const estado = (location.state ?? {}) as EstadoNavegacion;

  const [correo, setCorreo] = useState(estado.correo ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [recordar, setRecordar] = useState(false);

  const iniciarSesion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const respuesta = await api.post<RespuestaLogin>('/auth/login', {
        correo,
        password,
      });

      guardarSesion(respuesta.data.token, respuesta.data.usuario, recordar);

      const esAdmin = respuesta.data.usuario.rol === 'admin';
      const inicio = esAdmin ? '/admin' : '/cuenta';
      // Vuelve a la pantalla que se pidió, si corresponde a su rol
      const desde = estado.desde;
      const destino = desde && (esAdmin ? desde.startsWith('/admin') : desde.startsWith('/cuenta')) ? desde : inicio;
      navigate(destino, { replace: true });
    } catch (err) {
      // 401 en el login significa datos incorrectos: se muestra el mensaje de la API ("Correo o contraseña incorrectos")
      const texto = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(texto || mensajeError(err, 'No se pudo iniciar sesión. Verifica tus datos.'));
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

          <label className="cuenta-auth__recordar">
            <input
              type="checkbox"
              checked={recordar}
              onChange={(e) => setRecordar(e.target.checked)}
            />
            Mantener la sesión iniciada en este equipo
          </label>

          <Link
            to="/olvide-password"
            className="cuenta-auth__recuperar"
          >
            ¿Olvidaste tu contraseña?
          </Link>

          {estado.aviso && !error && (
            <p className="cuenta-auth__exito" role="status">
              {estado.aviso}
            </p>
          )}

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

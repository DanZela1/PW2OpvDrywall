import { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import Footer from './Footer';
import logo from '../../../assets/logo_1.png';

interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: 'admin' | 'cliente';
}

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem('token');
    const datos = sessionStorage.getItem('usuario');

    if (token && datos) {
      try {
        setUsuario(JSON.parse(datos) as Usuario);
      } catch {
        setUsuario(null);
      }
    } else {
      setUsuario(null);
    }
  }, [location]);

  const cerrarSesion = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    setUsuario(null);
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mismas clases que partials/header.hbs (navbar, container, logo) para que _header.less se aplique */}
      <header aria-label="Cabecera principal">
        <div className="navbar container">
          <div className="logo">
            <Link to="/">
              <img src={logo} alt="OPV Drywall - Instalación y Acabado Profesional" />
            </Link>
          </div>

          <nav aria-label="Pantallas públicas">
            <ul>
              <li><Link to="/cotizar">Cotizar</Link></li>
              <li><Link to="/consulta">Consultar proyecto</Link></li>
              <li><Link to="/servicios">Servicios</Link></li>
              <li><Link to="/fotos">Fotos</Link></li>
              <li><Link to="/opiniones">Opiniones</Link></li>
              <li><Link to="/faq">Preguntas frecuentes</Link></li>
              <li><Link to="/postular">Postular</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
            </ul>
          </nav>
        </div>

        {/* Segunda franja: cuenta (visitante y cliente) o administración (admin) y, a la derecha, el botón de salir */}
        <div className="subnav">
          {usuario?.rol !== 'admin' && (
            <nav aria-label="Cuenta">
              <ul>
                {!usuario ? (
                  <>
                    <li><Link to="/login">Iniciar sesión</Link></li>
                    <li><Link to="/registro">Crear cuenta</Link></li>
                    <li><Link to="/olvide-password">Olvidé mi contraseña</Link></li>
                  </>
                ) : (
                  usuario.rol === 'cliente' && (
                    <>
                      <li><Link to="/cuenta">Mi cuenta</Link></li>
                      <li><Link to="/cuenta/cotizaciones">Mis cotizaciones</Link></li>
                    </>
                  )
                )}
              </ul>
            </nav>
          )}

          {usuario?.rol === 'admin' && (
            <nav aria-label="Administración">
              <ul>
                <li><Link to="/admin">Panel</Link></li>
                <li><Link to="/admin/cotizaciones">Cotizaciones</Link></li>
                <li><Link to="/admin/proyectos">Proyectos</Link></li>
                <li><Link to="/admin/clientes">Clientes</Link></li>
                <li><Link to="/admin/servicios">Servicios</Link></li>
                <li><Link to="/admin/materiales">Materiales</Link></li>
                <li><Link to="/admin/galeria">Galería</Link></li>
                <li><Link to="/admin/categorias">Categorías</Link></li>
                <li><Link to="/admin/testimonios">Testimonios</Link></li>
                <li><Link to="/admin/preguntas">Preguntas</Link></li>
                <li><Link to="/admin/postulaciones">Postulaciones</Link></li>
                <li><Link to="/admin/contactos">Contactos</Link></li>
                <li><Link to="/admin/usuarios">Usuarios</Link></li>
              </ul>
            </nav>
          )}

          {usuario && (
            <button type="button" className="btn-sesion" onClick={cerrarSesion}>
              Cerrar sesión
            </button>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
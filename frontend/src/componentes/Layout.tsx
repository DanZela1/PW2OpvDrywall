import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Footer from './Footer';
import logo from '../../../assets/logo_1.png';

import { usarSesion } from '../hooks/usarSesion';
import { cerrarSesion as borrarSesion } from '../servicios/sesion';

// Enlaces del menú público (franja superior)
const ENLACES_PUBLICOS = [
  { a: '/', texto: 'Inicio' },
  { a: '/cotizar', texto: 'Cotizar' },
  { a: '/consulta', texto: 'Consultar proyecto' },
  { a: '/servicios', texto: 'Servicios' },
  { a: '/galeria', texto: 'Galería' },
  { a: '/testimonios', texto: 'Testimonios' },
  { a: '/faq', texto: 'Preguntas frecuentes' },
  { a: '/postular', texto: 'Trabaja con nosotros' },
  { a: '/contacto', texto: 'Contacto' },
];

// Enlaces de la administración (segunda franja, solo para el administrador)
const ENLACES_ADMIN = [
  { a: '/admin', texto: 'Panel' },
  { a: '/admin/cotizaciones', texto: 'Cotizaciones' },
  { a: '/admin/proyectos', texto: 'Proyectos' },
  { a: '/admin/clientes', texto: 'Clientes' },
  { a: '/admin/servicios', texto: 'Servicios' },
  { a: '/admin/materiales', texto: 'Materiales' },
  { a: '/admin/galeria', texto: 'Galería' },
  { a: '/admin/categorias', texto: 'Categorías' },
  { a: '/admin/testimonios', texto: 'Testimonios' },
  { a: '/admin/preguntas', texto: 'Preguntas' },
  { a: '/admin/postulaciones', texto: 'Postulaciones' },
  { a: '/admin/contactos', texto: 'Contactos' },
  { a: '/admin/usuarios', texto: 'Usuarios' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuario = usarSesion(); // se actualiza solo al iniciar o cerrar sesión
  // En pantallas pequeñas el menú empieza cerrado y se abre con el botón "Menú"
  const [abierto, setAbierto] = useState(false);

  // Al cambiar de pantalla se cierra el menú móvil y se vuelve arriba
  useEffect(() => {
    setAbierto(false);
    window.scrollTo({ top: 0 });
  }, [location]);

  const cerrarSesion = () => {
    borrarSesion();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mismas clases que partials/header.hbs (navbar, container, logo) para que _header.less se aplique */}
      <header aria-label="Cabecera principal" className={abierto ? 'abierto' : ''}>
        <div className="navbar container">
          <div className="logo">
            <Link to="/">
              <img src={logo} alt="OPV Drywall - Instalación y Acabado Profesional" />
            </Link>
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={abierto}
            aria-controls="menu-principal"
            onClick={() => setAbierto((v) => !v)}
          >
            {abierto ? 'Cerrar' : 'Menú'}
          </button>

          <nav aria-label="Pantallas públicas" id="menu-principal">
            <ul>
              {ENLACES_PUBLICOS.map((e) => (
                <li key={e.a}><NavLink to={e.a} end>{e.texto}</NavLink></li>
              ))}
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
                    <li><NavLink to="/login">Iniciar sesión</NavLink></li>
                    <li><NavLink to="/registro">Crear cuenta</NavLink></li>
                  </>
                ) : (
                  usuario.rol === 'cliente' && (
                    <>
                      <li><NavLink to="/cuenta" end>Mi cuenta</NavLink></li>
                      <li><NavLink to="/cuenta/cotizaciones">Mis cotizaciones</NavLink></li>
                    </>
                  )
                )}
              </ul>
            </nav>
          )}

          {usuario?.rol === 'admin' && (
            <nav aria-label="Administración">
              <ul>
                {ENLACES_ADMIN.map((e) => (
                  <li key={e.a}><NavLink to={e.a} end={e.a === '/admin'}>{e.texto}</NavLink></li>
                ))}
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

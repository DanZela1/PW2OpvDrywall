import { Outlet } from 'react-router-dom';
import Footer from './Footer';
import Header from './Header';

// Estructura final: encabezado con logo y menú, contenido de cada pantalla y pie de página
export default function Layout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
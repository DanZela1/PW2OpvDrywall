import { Link } from 'react-router-dom';

// Se muestra cuando la dirección no existe (ruta "*")
export default function NoEncontrada() {
  return (
    <section style={{ textAlign: 'center' }}>
      <h2>Página no encontrada</h2>
      <p style={{ marginBottom: 24 }}>La dirección que buscas no existe o fue movida.</p>
      <Link className="btn" to="/">Volver al inicio</Link>
    </section>
  );
}

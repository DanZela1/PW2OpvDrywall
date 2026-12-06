import type { ReactNode } from 'react';

// Contenedor de todas las pantallas de administración (tarjeta blanca centrada). Los estilos están en estilos/app.less.
export default function PaginaAdmin({ titulo, ancho = 1200, children }: { titulo: string; ancho?: number; children: ReactNode }) {
  return (
    <section className="admin" style={{ maxWidth: ancho }}>
      <h2>{titulo}</h2>
      {children}
    </section>
  );
}

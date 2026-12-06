import type { ReactNode } from 'react';

export default function TarjetaDato({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="tarjeta-dato">
      <h3>{titulo}</h3>
      {children}
    </div>
  );
}

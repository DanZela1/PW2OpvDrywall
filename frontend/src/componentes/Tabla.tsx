import type { ReactNode } from 'react';

// Tabla de administración: encabezados, filas y mensaje cuando no hay datos. Se desplaza en horizontal en pantallas angostas.
// Cada fila lleva una clave única (el id del registro) y sus celdas ya armadas por la pantalla.
export interface Fila {
  clave: string | number;
  celdas: ReactNode[];
}

export default function Tabla({ columnas, filas, vacio }: { columnas: string[]; filas: Fila[]; vacio: string }) {
  return (
    <div className="tabla-envoltura">
      <table className="tabla">
        <thead>
          <tr>{columnas.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {filas.length === 0 && (
            <tr><td className="vacio" colSpan={columnas.length}>{vacio}</td></tr>
          )}
          {filas.map((f) => (
            <tr key={f.clave}>
              {f.celdas.map((contenido, i) => <td key={i}>{contenido}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

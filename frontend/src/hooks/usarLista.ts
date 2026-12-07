import { useEffect, useState } from 'react';
import { mensajeError, type RespuestaLista } from '../tipos';
import { api } from '../servicios/cliente';

// Pide un listado a la API ({ total, pagina, limite, datos }) y devuelve los datos con su estado de carga y de error
export function usarLista<T>(ruta: string, params: Record<string, unknown> = {}) {
  const [datos, setDatos] = useState<T[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Los parámetros se comparan como texto para que la petición solo se repita si de verdad cambian
  const clave = JSON.stringify(params);

  useEffect(() => {
    let montado = true;
    setCargando(true);
    setError(null);
    api
      .get<RespuestaLista<T>>(ruta, { params: JSON.parse(clave) })
      .then(({ data }) => {
        if (montado) setDatos(data.datos);
      })
      .catch((e) => {
        if (montado) setError(mensajeError(e));
      })
      .finally(() => {
        if (montado) setCargando(false);
      });
    return () => {
      montado = false;
    };
  }, [ruta, clave]);

  return { datos, cargando, error };
}
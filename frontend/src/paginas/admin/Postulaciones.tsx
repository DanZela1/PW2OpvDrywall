import { useCallback, useEffect, useState } from 'react';
import { api } from '../../servicios/cliente';
import { mensajeError, type RespuestaLista } from '../../tipos';
import PaginaAdmin from '../../componentes/PaginaAdmin';
import Mensajes from '../../componentes/Mensajes';
import Tabla from '../../componentes/Tabla';
import Paginacion from '../../componentes/Paginacion';
import Etiqueta from '../../componentes/Etiqueta';
import Cargando from '../../componentes/Cargando';
import { fecha, nombreEstado } from '../../utils/formato';

// Pantalla /#/admin/postulaciones. Endpoints: GET /postulaciones, PATCH /postulaciones/:id/estado,
// GET /postulaciones/:id/cv (archivo privado: se descarga con el token de administrador) y DELETE /postulaciones/:id.
type Estado = 'nueva' | 'revisada' | 'aceptada' | 'rechazada';
const ESTADOS: Estado[] = ['nueva', 'revisada', 'aceptada', 'rechazada'];

interface Postulacion {
  id: number;
  nombre: string;
  correo: string;
  telefono: string;
  experiencia: string | null;
  cv: string | null;
  estado: Estado;
  createdAt: string;
}

const LIMITE = 10;

export default function Postulaciones() {
  const [lista, setLista] = useState<RespuestaLista<Postulacion> | null>(null);
  const [pagina, setPagina] = useState(1);
  const [busqueda, setBusqueda] = useState('');
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const { data } = await api.get<RespuestaLista<Postulacion>>('/postulaciones', {
        params: { pagina, limite: LIMITE, ordenarPor: 'createdAt', dir: 'desc', ...(q && { q }), ...(estado && { estado }) },
      });
      setLista(data);
      setError(null);
    } catch (e) {
      setError(mensajeError(e));
    }
  }, [pagina, q, estado]);

  useEffect(() => { void cargar(); }, [cargar]);

  const buscar = () => { setPagina(1); setQ(busqueda.trim()); };

  const cambiarEstado = async (p: Postulacion, nuevo: Estado) => {
    setError(null);
    setAviso(null);
    try {
      await api.patch(`/postulaciones/${p.id}/estado`, { estado: nuevo });
      setAviso(`Postulación de ${p.nombre}: ${nuevo}. Se le avisó por correo.`);
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  // El CV es privado: se pide con el token y se guarda con el nombre que manda la API
  const descargarCV = async (p: Postulacion) => {
    setError(null);
    try {
      const { data } = await api.get<Blob>(`/postulaciones/${p.id}/cv`, { responseType: 'blob' });
      const extension = p.cv?.includes('.') ? p.cv.slice(p.cv.lastIndexOf('.')) : '';
      const url = URL.createObjectURL(data);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `CV-${p.nombre.replace(/\s+/g, '_')}${extension}`;
      enlace.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const eliminar = async (p: Postulacion) => {
    if (!window.confirm(`¿Eliminar la postulación de ${p.nombre}? También se borra su CV.`)) return;
    setError(null);
    setAviso(null);
    try {
      await api.delete(`/postulaciones/${p.id}`);
      setAviso('Postulación eliminada.');
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <PaginaAdmin titulo="Postulaciones">
      <p>Revisa quién quiere trabajar con OPV Drywall. Al cambiar el estado, la persona recibe un correo.</p>
      <Mensajes error={error} aviso={aviso} />

      <div className="barra">
        <input
          type="search" aria-label="Buscar postulaciones" placeholder="Buscar por nombre, correo o teléfono"
          value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') buscar(); }}
        />
        <button type="button" onClick={buscar}>Buscar</button>
        <select aria-label="Filtrar por estado" value={estado} onChange={(e) => { setPagina(1); setEstado(e.target.value); }}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((x) => <option key={x} value={x}>{nombreEstado(x)}</option>)}
        </select>
      </div>

      {!lista && !error && <Cargando texto="Cargando postulaciones…" />}
      {lista && (
        <>
          <Tabla
            columnas={['Fecha', 'Persona', 'Experiencia', 'CV', 'Estado', 'Acciones']}
            vacio="No hay postulaciones para mostrar."
            filas={lista.datos.map((p) => ({
              clave: p.id,
              celdas: [
                fecha(p.createdAt),
                <>{p.nombre}<small style={{ display: 'block' }}>{p.correo}</small><small style={{ display: 'block' }}>{p.telefono}</small></>,
                p.experiencia
                  ? <details><summary>Leer experiencia</summary><p style={{ maxWidth: 360, whiteSpace: 'pre-wrap' }}>{p.experiencia}</p></details>
                  : '—',
                p.cv ? <button type="button" className="secundario" onClick={() => void descargarCV(p)}>Descargar</button> : 'Sin CV',
                <Etiqueta valor={p.estado} />,
                <div className="acciones-fila">
                  <select
                    aria-label={`Cambiar el estado de ${p.nombre}`} value={p.estado}
                    onChange={(e) => void cambiarEstado(p, e.target.value as Estado)}
                  >
                    {ESTADOS.map((x) => <option key={x} value={x}>{nombreEstado(x)}</option>)}
                  </select>
                  <button type="button" className="peligro" onClick={() => void eliminar(p)}>Eliminar</button>
                </div>,
              ],
            }))}
          />
          <Paginacion pagina={pagina} total={lista.total} limite={LIMITE} etiqueta="postulaciones" onCambiar={setPagina} />
        </>
      )}
    </PaginaAdmin>
  );
}

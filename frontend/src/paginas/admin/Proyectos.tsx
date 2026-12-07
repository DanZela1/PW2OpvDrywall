import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { mensajeError } from '../../api/errores';
import PaginaAdmin from '../../componentes/PaginaAdmin';
import Etiqueta from '../../componentes/Etiqueta';
import Mensajes from '../../componentes/Mensajes';
import Tabla from '../../componentes/Tabla';
import Paginacion from '../../componentes/Paginacion';
import { ESTADOS_PROYECTO as ESTADOS, type EstadoProyecto as Estado } from '../../tipos';
import { nombreEstado } from '../../utils/formato';

// Cotización que todavía no tiene proyecto (opciones del selector "Cotización")
interface CotizacionLibre {
  id: number;
  nombre: string;
  tipoServicio: string;
  estado: string;
  proyecto: { id: number } | null;
}

interface Proyecto {
  id: number;
  codigo: string;
  clienteCorreo: string;
  estado: Estado;
  notas: string | null;
  cotizacion: { id: number; nombre: string; tipoServicio: string; estado: string } | null;
}
interface RespuestaLista<T> { total: number; pagina: number; limite: number; datos: T[] }
interface Formulario { cotizacionId: string; clienteCorreo: string; estado: Estado; notas: string; comentario: string }

const VACIO: Formulario = { cotizacionId: '', clienteCorreo: '', estado: 'Cotización enviada', notas: '', comentario: '' };
const LIMITE = 10;
const campo: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4 };

export default function Proyectos() {
  const [lista, setLista] = useState<RespuestaLista<Proyecto> | null>(null);
  const [pagina, setPagina] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState<Formulario>(VACIO);
  const [editando, setEditando] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [libres, setLibres] = useState<CotizacionLibre[]>([]);

  const cargar = useCallback(() => {
    api
      .get<RespuestaLista<Proyecto>>('/proyectos', {
        params: { pagina, limite: LIMITE, ...(filtroEstado && { estado: filtroEstado }), ...(q && { q }) },
      })
      .then((r) => { setLista(r.data); setError(null); })
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar los proyectos.')));
  }, [pagina, filtroEstado, q]);

  useEffect(() => { cargar(); }, [cargar]);

  // Cotizaciones que se pueden asociar a un proyecto nuevo: las que aún no tienen uno (y no están rechazadas)
  const cargarLibres = useCallback(() => {
    api
      .get<RespuestaLista<CotizacionLibre>>('/cotizaciones', { params: { limite: 100 } })
      .then((r) => setLibres(r.data.datos.filter((c) => !c.proyecto && c.estado !== 'rechazada')))
      .catch(() => setLibres([]));
  }, []);
  useEffect(() => { cargarLibres(); }, [cargarLibres]);

  const limpiar = () => { setForm(VACIO); setEditando(null); };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAviso(null);
    try {
      if (editando === null) {
        await api.post('/proyectos', {
          estado: form.estado,
          ...(form.cotizacionId.trim() && { cotizacionId: Number(form.cotizacionId) }),
          ...(form.clienteCorreo.trim() && { clienteCorreo: form.clienteCorreo }),
          ...(form.notas.trim() && { notas: form.notas }),
          ...(form.comentario.trim() && { comentario: form.comentario.trim() }),
        });
        setAviso('Proyecto creado. Se le envió el código de seguimiento al cliente por correo.');
        cargarLibres();
      } else {
        await api.put(`/proyectos/${editando}`, {
          clienteCorreo: form.clienteCorreo,
          estado: form.estado,
          ...(form.notas.trim() && { notas: form.notas }),
          ...(form.comentario.trim() && { comentario: form.comentario.trim() }),
        });
        setAviso('Proyecto actualizado.');
      }
      limpiar();
      cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar el proyecto.'));
    }
  };

  const editar = (p: Proyecto) => {
    setEditando(p.id);
    setForm({ cotizacionId: '', clienteCorreo: p.clienteCorreo, estado: p.estado, notas: p.notas ?? '', comentario: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminar = async (p: Proyecto) => {
    if (!window.confirm(`¿Eliminar el proyecto ${p.codigo}?`)) return;
    setError(null);
    setAviso(null);
    try {
      await api.delete(`/proyectos/${p.id}`);
      setAviso('Proyecto eliminado.');
      cargar();
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar el proyecto.'));
    }
  };

  return (
    <PaginaAdmin titulo="Proyectos">
      <form onSubmit={guardar} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 30 }}>
        <h3 style={{ gridColumn: '1 / -1' }}>{editando === null ? 'Nuevo proyecto' : `Editando proyecto #${editando}`}</h3>
        {editando === null && (
          <label style={campo}>
            Cotización
            <select value={form.cotizacionId} onChange={(e) => setForm({ ...form, cotizacionId: e.target.value })}>
              <option value="">Sin cotización</option>
              {libres.map((c) => (
                <option key={c.id} value={c.id}>#{c.id} · {c.nombre} · {c.tipoServicio} ({nombreEstado(c.estado)})</option>
              ))}
            </select>
          </label>
        )}
        <label style={campo}>
          Correo del cliente {editando === null ? (form.cotizacionId ? '(opcional: se usa el de la cotización)' : '*') : '*'}
          <input
            type="email"
            maxLength={120}
            required={editando !== null || !form.cotizacionId}
            value={form.clienteCorreo}
            onChange={(e) => setForm({ ...form, clienteCorreo: e.target.value })}
          />
        </label>
        <label style={campo}>
          Etapa
          <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value as Estado })}>
            {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label style={{ ...campo, gridColumn: '1 / -1' }}>
          Comentario para el cliente (opcional: aparece en su seguimiento y, si cambia la etapa, en el correo)
          <textarea maxLength={500} rows={2} value={form.comentario} onChange={(e) => setForm({ ...form, comentario: e.target.value })} />
        </label>
        <label style={{ ...campo, gridColumn: '1 / -1' }}>
          Notas internas (el cliente no las ve)
          <textarea maxLength={1000} rows={2} value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
        </label>
        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
          <button type="submit">{editando === null ? 'Crear proyecto' : 'Guardar cambios'}</button>
          {editando !== null && <button type="button" className="secundario" onClick={limpiar}>Cancelar</button>}
        </div>
      </form>

      <Mensajes error={error} aviso={aviso} />

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 15 }}>
        <input
          placeholder="Buscar por código o correo"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setPagina(1); setQ(busqueda.trim()); } }}
          style={{ flex: '1 1 260px', padding: 8 }}
        />
        <button onClick={() => { setPagina(1); setQ(busqueda.trim()); }}>Buscar</button>
        <select value={filtroEstado} onChange={(e) => { setPagina(1); setFiltroEstado(e.target.value); }} aria-label="Filtrar por etapa">
          <option value="">Todas las etapas</option>
          {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {!lista && !error && <p>Cargando…</p>}
      {lista && (
        <>
          <Tabla
            columnas={['Código', 'Correo del cliente', 'Etapa', 'Cotización', 'Notas', 'Acciones']}
            vacio="No hay proyectos."
            filas={lista.datos.map((p) => ({
              clave: p.id,
              celdas: [
                p.codigo,
                p.clienteCorreo,
                <Etiqueta valor={p.estado} />,
                p.cotizacion ? `#${p.cotizacion.id} ${p.cotizacion.tipoServicio}` : '—',
                p.notas ?? '—',
                <>
                  <button onClick={() => editar(p)}>Editar</button>{' '}
                  <button type="button" className="peligro" onClick={() => eliminar(p)}>Eliminar</button>
                </>,
              ],
            }))}
          />
          <Paginacion pagina={pagina} total={lista.total} limite={LIMITE} etiqueta="proyectos" onCambiar={setPagina} />
        </>
      )}
    </PaginaAdmin>
  );
}
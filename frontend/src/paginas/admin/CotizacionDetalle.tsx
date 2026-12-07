import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../servicios/cliente';
import { mensajeError } from '../../servicios/errores';
import { dinero, type Cotizacion, type Historial } from '../../tipos';
import PaginaAdmin from '../../componentes/PaginaAdmin';
import Mensajes from '../../componentes/Mensajes';
import Tabla from '../../componentes/Tabla';
import Etiqueta from '../../componentes/Etiqueta';
import Cargando from '../../componentes/Cargando';
import CambiarEstadoCotizacion from '../../componentes/CambiarEstadoCotizacion';
import { fechaHora, nombreEstado } from '../../utils/formato';
import EditorLineas, { aPayload, desdeLinea, lineaVacia, usarCatalogos, validarLineas, type LineaForm } from '../../componentes/EditorLineas';

// Pantalla /#/admin/cotizaciones/:id. Endpoints: GET /cotizaciones/:id, GET /cotizaciones/:id/historial
// PUT /cotizaciones/:id/detalle (reemplaza las líneas y recalcula los montos; no se permite si ya fue aceptada)
// y PATCH /cotizaciones/:id/estado (cambio de estado con comentario para el cliente).
const NOMBRE_TIPO: Record<string, string> = { servicio: 'Servicio', material: 'Material', manual: 'Manual' };

export default function CotizacionDetalle() {
  const { id } = useParams<{ id: string }>();
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null);
  const [historial, setHistorial] = useState<Historial[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Edición de líneas
  const [editando, setEditando] = useState(false);
  const [lineas, setLineas] = useState<LineaForm[]>([]);
  const [aplicarImpuesto, setAplicarImpuesto] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const catalogos = usarCatalogos(editando);

  const cargar = useCallback(async () => {
    try {
      const [c, h] = await Promise.all([
        api.get<Cotizacion>(`/cotizaciones/${id}`),
        api.get<Historial[]>(`/cotizaciones/${id}/historial`),
      ]);
      setCotizacion(c.data);
      setHistorial(h.data);
      setError(null);
    } catch (e) {
      setError(mensajeError(e, 'No se pudo cargar la cotización.'));
    }
  }, [id]);

  useEffect(() => {
    setCotizacion(null);
    setEditando(false);
    setAviso(null);
    void cargar();
  }, [cargar]);

  const empezarEdicion = () => {
    if (!cotizacion) return;
    const actuales = (cotizacion.detalle ?? []).map(desdeLinea);
    setLineas(actuales.length > 0 ? actuales : [lineaVacia()]);
    setAplicarImpuesto((cotizacion.impuesto ?? 0) > 0 || cotizacion.impuesto === null);
    setError(null);
    setAviso(null);
    setEditando(true);
  };

  const guardar = async () => {
    const problema = validarLineas(lineas, catalogos);
    if (problema) {
      setError(problema);
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      await api.put(`/cotizaciones/${id}/detalle`, { aplicarImpuesto, items: aPayload(lineas) });
      setEditando(false);
      setAviso('Líneas actualizadas. Los montos se recalcularon.');
      await cargar();
    } catch (e) {
      setError(mensajeError(e, 'No se pudo guardar el detalle.'));
    } finally {
      setGuardando(false);
    }
  };

  const aceptada = cotizacion?.estado === 'aceptada';

  return (
    <PaginaAdmin titulo={`Detalle de cotización #${id}`} ancho={1000}>
      <p><Link to="/admin/cotizaciones">← Volver a cotizaciones</Link></p>
      <Mensajes error={error} aviso={aviso} />
      {!cotizacion && !error && <Cargando />}

      {cotizacion && (
        <>
          <h3>Datos</h3>
          <p><strong>Estado:</strong> <Etiqueta valor={cotizacion.estado} /></p>
          <CambiarEstadoCotizacion
            id={cotizacion.id}
            estado={cotizacion.estado}
            total={cotizacion.total}
            onCambiado={(texto) => { setError(null); setAviso(texto); void cargar(); }}
            onError={(texto) => { setAviso(null); setError(texto); }}
          />
          <p><strong>Cliente:</strong> {cotizacion.nombre} — {cotizacion.correo} — {cotizacion.telefono}</p>
          <p><strong>Servicio:</strong> {cotizacion.tipoServicio}</p>
          <p><strong>Ubicación:</strong> {cotizacion.ubicacion}</p>
          <p><strong>Descripción:</strong> {cotizacion.descripcion}</p>
          <p>
            <strong>Proyecto:</strong>{' '}
            {cotizacion.proyecto ? `${cotizacion.proyecto.codigo} (${cotizacion.proyecto.estado})` : 'Sin proyecto'}
          </p>

          <h3>Líneas de la cotización</h3>
          {!editando ? (
            <>
              <Tabla
                columnas={['Tipo', 'Descripción', 'Cantidad', 'Precio unitario', 'Subtotal']}
                vacio="Esta cotización todavía no tiene detalle."
                filas={(cotizacion.detalle ?? []).map((l) => ({
                  clave: l.id,
                  celdas: [NOMBRE_TIPO[l.tipo] ?? l.tipo, l.descripcion, l.cantidad, dinero(l.precioUnitario), dinero(l.subtotal)],
                }))}
              />
              <div className="resumen">
                <span>Subtotal: <strong>{dinero(cotizacion.subtotal)}</strong></span>
                <span>Impuesto: <strong>{dinero(cotizacion.impuesto)}</strong></span>
                <span className="total">Total: <strong>{dinero(cotizacion.total)}</strong></span>
              </div>
              <div className="barra">
                <button type="button" onClick={empezarEdicion} disabled={aceptada}>Editar líneas</button>
                {!aceptada && !(Number(cotizacion.total) > 0) && (
                  <small>Esta cotización aún no tiene precios: agrégalos con «Editar líneas» antes de aceptarla.</small>
                )}
                {aceptada && <small>Una cotización aceptada ya no se puede editar: ya generó su proyecto.</small>}
              </div>
            </>
          ) : (
            <>
              {catalogos.cargando && <Cargando texto="Cargando servicios y materiales…" />}
              <Mensajes error={catalogos.error} />
              <EditorLineas
                lineas={lineas} onChange={setLineas} catalogos={catalogos}
                aplicarImpuesto={aplicarImpuesto} onImpuesto={setAplicarImpuesto}
              />
              <div className="barra">
                <button type="button" onClick={() => void guardar()} disabled={guardando || catalogos.cargando}>
                  {guardando ? 'Guardando…' : 'Guardar líneas'}
                </button>
                <button type="button" className="secundario" onClick={() => { setEditando(false); setError(null); }} disabled={guardando}>
                  Cancelar
                </button>
              </div>
            </>
          )}

          <h3>Historial</h3>
          <ol className="linea-tiempo">
            {historial.map((h) => (
              <li key={h.id}>
                {fechaHora(h.createdAt)}:{' '}
                {h.estadoAnterior === h.estadoNuevo
                  ? <strong>{nombreEstado(h.estadoNuevo)}</strong>
                  : <>{h.estadoAnterior ? nombreEstado(h.estadoAnterior) : 'Inicio'} → <strong>{nombreEstado(h.estadoNuevo)}</strong></>}
                {h.autor ? ` (por ${h.autor.nombre})` : ''}
                {h.comentario ? ` — ${h.comentario}` : ''}
              </li>
            ))}
          </ol>
        </>
      )}
    </PaginaAdmin>
  );
}

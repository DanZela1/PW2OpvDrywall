import { useEffect, useState } from 'react';
import { api } from '../servicios/cliente';
import { dinero, mensajeError, type Linea, type RespuestaLista } from '../tipos';

// Editor de las líneas de una cotización (servicio, material o ítem manual).
// Lo usan "Nueva cotización con detalle" y "Detalle de cotización" (editar líneas). La API vuelve a calcular y validar todo.

export type TipoLinea = 'servicio' | 'material' | 'manual';

export interface LineaForm {
  clave: number; // identificador local para React (no se envía)
  tipo: TipoLinea;
  refId: string; // id del servicio o material elegido
  descripcion: string; // solo para ítems manuales
  cantidad: string;
  precio: string; // vacío = usar el precio del catálogo
}

export interface OpcionCatalogo {
  id: number;
  nombre: string;
  precio: number | null;
}

export interface Catalogos {
  servicios: OpcionCatalogo[];
  materiales: OpcionCatalogo[];
  cargando: boolean;
  error: string | null;
}

interface ServicioApi { id: number; nombre: string; precioBase: number | null; activo: boolean }
interface MaterialApi { id: number; nombre: string; precioUnitario: number; activo: boolean }

// Carga los servicios y materiales activos (la API solo muestra precios a administradores)
export function usarCatalogos(activo = true): Catalogos {
  const [estado, setEstado] = useState<Catalogos>({ servicios: [], materiales: [], cargando: activo, error: null });

  useEffect(() => {
    if (!activo) return;
    let montado = true;
    setEstado((e) => ({ ...e, cargando: true, error: null }));
    Promise.all([
      api.get<RespuestaLista<ServicioApi>>('/servicios', { params: { limite: 100 } }),
      api.get<RespuestaLista<MaterialApi>>('/materiales', { params: { limite: 100 } }),
    ])
      .then(([s, m]) => {
        if (!montado) return;
        setEstado({
          servicios: s.data.datos.filter((x) => x.activo).map((x) => ({ id: x.id, nombre: x.nombre, precio: x.precioBase })),
          materiales: m.data.datos.filter((x) => x.activo).map((x) => ({ id: x.id, nombre: x.nombre, precio: x.precioUnitario })),
          cargando: false,
          error: null,
        });
      })
      .catch((e) => {
        if (montado) setEstado((p) => ({ ...p, cargando: false, error: mensajeError(e) }));
      });
    return () => {
      montado = false;
    };
  }, [activo]);

  return estado;
}

let contador = 0;
export const lineaVacia = (): LineaForm => ({ clave: ++contador, tipo: 'servicio', refId: '', descripcion: '', cantidad: '1', precio: '' });

// Convierte una línea ya guardada en la cotización a una línea editable
export function desdeLinea(l: Linea & { servicioId?: number | null; materialId?: number | null }): LineaForm {
  const base = { clave: ++contador, cantidad: String(l.cantidad), precio: String(l.precioUnitario) };
  if (l.tipo === 'servicio' && l.servicioId) return { ...base, tipo: 'servicio', refId: String(l.servicioId), descripcion: '' };
  if (l.tipo === 'material' && l.materialId) return { ...base, tipo: 'material', refId: String(l.materialId), descripcion: '' };
  // Manual, o un servicio/material que ya no existe en el catálogo: se conserva como ítem manual
  return { ...base, tipo: 'manual', refId: '', descripcion: l.descripcion };
}

const numero = (t: string): number => Number(t.replace(',', '.'));

function precioDe(l: LineaForm, c: Catalogos): number | null {
  if (l.precio.trim() !== '') return numero(l.precio);
  const lista = l.tipo === 'servicio' ? c.servicios : l.tipo === 'material' ? c.materiales : [];
  return lista.find((x) => String(x.id) === l.refId)?.precio ?? null;
}

export const subtotalDe = (l: LineaForm, c: Catalogos): number | null => {
  const p = precioDe(l, c);
  const q = numero(l.cantidad);
  return p === null || !Number.isFinite(p) || !Number.isFinite(q) ? null : Math.round((p * q + Number.EPSILON) * 100) / 100;
};

// Devuelve el primer problema encontrado, o null si todo está bien
export function validarLineas(lineas: LineaForm[], c: Catalogos): string | null {
  if (lineas.length === 0) return 'Agrega al menos una línea.';
  for (const [i, l] of lineas.entries()) {
    const donde = `Línea ${i + 1}`;
    if (!(numero(l.cantidad) > 0)) return `${donde}: la cantidad debe ser mayor que 0.`;
    if (l.tipo !== 'manual' && !l.refId) return `${donde}: elige un ${l.tipo}.`;
    if (l.tipo === 'manual' && !l.descripcion.trim()) return `${donde}: escribe la descripción.`;
    const p = precioDe(l, c);
    if (p === null) return `${donde}: escribe el precio unitario.`;
    if (!Number.isFinite(p) || p < 0) return `${donde}: el precio no es válido.`;
  }
  return null;
}

// Lo que se envía a la API (si el precio está vacío, la API usa el del catálogo)
export function aPayload(lineas: LineaForm[]) {
  return lineas.map((l) => {
    const cantidad = numero(l.cantidad);
    const precio = l.precio.trim() !== '' ? { precioUnitario: numero(l.precio) } : {};
    if (l.tipo === 'servicio') return { tipo: l.tipo, servicioId: Number(l.refId), cantidad, ...precio };
    if (l.tipo === 'material') return { tipo: l.tipo, materialId: Number(l.refId), cantidad, ...precio };
    return { tipo: l.tipo, descripcion: l.descripcion.trim(), cantidad, precioUnitario: numero(l.precio) };
  });
}

export const PORCENTAJE_ESTIMADO = 15;

export function totalesEstimados(lineas: LineaForm[], c: Catalogos, aplicarImpuesto: boolean) {
  const subtotal = lineas.reduce((suma, l) => suma + (subtotalDe(l, c) ?? 0), 0);
  const impuesto = aplicarImpuesto ? (subtotal * PORCENTAJE_ESTIMADO) / 100 : 0;
  return { subtotal, impuesto, total: subtotal + impuesto };
}

interface Props {
  lineas: LineaForm[];
  onChange: (lineas: LineaForm[]) => void;
  catalogos: Catalogos;
  aplicarImpuesto: boolean;
  onImpuesto: (valor: boolean) => void;
}

export default function EditorLineas({ lineas, onChange, catalogos, aplicarImpuesto, onImpuesto }: Props) {
  const cambiar = (clave: number, cambios: Partial<LineaForm>) =>
    onChange(lineas.map((l) => (l.clave === clave ? { ...l, ...cambios } : l)));
  const totales = totalesEstimados(lineas, catalogos, aplicarImpuesto);

  return (
    <div>
      <div className="tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th scope="col">Tipo</th>
              <th scope="col">Servicio / material / descripción</th>
              <th scope="col">Cantidad</th>
              <th scope="col">Precio unitario</th>
              <th scope="col">Subtotal</th>
              <th scope="col"><span className="sr-only">Quitar</span></th>
            </tr>
          </thead>
          <tbody>
            {lineas.map((l, i) => {
              const lista = l.tipo === 'servicio' ? catalogos.servicios : catalogos.materiales;
              const elegido = lista.find((x) => String(x.id) === l.refId);
              return (
                <tr key={l.clave}>
                  <td>
                    <select
                      aria-label={`Tipo de la línea ${i + 1}`}
                      value={l.tipo}
                      onChange={(e) => cambiar(l.clave, { tipo: e.target.value as TipoLinea, refId: '', precio: '' })}
                    >
                      <option value="servicio">Servicio</option>
                      <option value="material">Material</option>
                      <option value="manual">Manual</option>
                    </select>
                  </td>
                  <td>
                    {l.tipo === 'manual' ? (
                      <input
                        aria-label={`Descripción de la línea ${i + 1}`} maxLength={200} placeholder="Descripción"
                        value={l.descripcion} onChange={(e) => cambiar(l.clave, { descripcion: e.target.value })}
                      />
                    ) : (
                      <select
                        aria-label={`${l.tipo === 'servicio' ? 'Servicio' : 'Material'} de la línea ${i + 1}`}
                        value={l.refId}
                        onChange={(e) => cambiar(l.clave, { refId: e.target.value, precio: '' })}
                      >
                        <option value="">Elige…</option>
                        {lista.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
                      </select>
                    )}
                  </td>
                  <td>
                    <input
                      aria-label={`Cantidad de la línea ${i + 1}`} type="number" min="0.01" step="any" style={{ width: 90 }}
                      value={l.cantidad} onChange={(e) => cambiar(l.clave, { cantidad: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      aria-label={`Precio unitario de la línea ${i + 1}`} type="number" min="0" step="any" style={{ width: 120 }}
                      placeholder={elegido?.precio != null ? `Catálogo: ${elegido.precio}` : 'Precio'}
                      value={l.precio} onChange={(e) => cambiar(l.clave, { precio: e.target.value })}
                    />
                  </td>
                  <td>{dinero(subtotalDe(l, catalogos))}</td>
                  <td>
                    <button type="button" className="peligro" aria-label={`Quitar la línea ${i + 1}`} onClick={() => onChange(lineas.filter((x) => x.clave !== l.clave))}>
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}
            {lineas.length === 0 && <tr><td className="vacio" colSpan={6}>Todavía no hay líneas.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="barra">
        <button type="button" className="secundario" onClick={() => onChange([...lineas, lineaVacia()])}>+ Agregar línea</button>
        <label style={{ flexDirection: 'row', alignItems: 'center', display: 'flex', gap: 8 }}>
          <input type="checkbox" checked={aplicarImpuesto} onChange={(e) => onImpuesto(e.target.checked)} />
          Aplicar impuesto (ISV {PORCENTAJE_ESTIMADO} %)
        </label>
      </div>

      <div className="resumen" aria-live="polite">
        <span>Subtotal: <strong>{dinero(totales.subtotal)}</strong></span>
        <span>Impuesto: <strong>{dinero(totales.impuesto)}</strong></span>
        <span className="total">Total estimado: <strong>{dinero(totales.total)}</strong></span>
      </div>
      <p style={{ fontSize: '0.82rem', color: '#555', marginTop: 6 }}>
        Es una estimación: la API calcula los montos finales al guardar.
      </p>
    </div>
  );
}

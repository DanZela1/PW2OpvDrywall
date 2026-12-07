import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../servicios/cliente';
import { mensajeError } from '../../tipos';
import PaginaAdmin from '../../componentes/PaginaAdmin';
import Mensajes from '../../componentes/Mensajes';
import Cargando from '../../componentes/Cargando';
import EditorLineas, { aPayload, lineaVacia, usarCatalogos, validarLineas, type LineaForm } from '../../componentes/EditorLineas';

// Pantalla /#/admin/cotizaciones/nueva. Endpoint: POST /cotizaciones/con-detalle
// Crea cliente (o reutiliza el del mismo correo) + cotización + líneas + montos en una sola transacción.
interface Datos {
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
  tipoServicio: string;
  ubicacion: string;
  descripcion: string;
}
type Errores = Partial<Record<keyof Datos, string>>;

const VACIO: Datos = { nombre: '', correo: '', telefono: '', direccion: '', tipoServicio: '', ubicacion: '', descripcion: '' };
const soloDigitos = (t: string): string => t.replace(/[\s-]/g, '');

function validar(d: Datos): Errores {
  const e: Errores = {};
  if (!d.nombre.trim()) e.nombre = 'El nombre del cliente es requerido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'Escribe un correo válido.';
  if (!/^\d{8,10}$/.test(soloDigitos(d.telefono))) e.telefono = 'El teléfono debe tener entre 8 y 10 dígitos.';
  if (!d.tipoServicio.trim()) e.tipoServicio = 'Indica el tipo de servicio.';
  if (!d.ubicacion.trim()) e.ubicacion = 'La ubicación es requerida.';
  if (!d.descripcion.trim()) e.descripcion = 'Describe el trabajo.';
  return e;
}

export default function CotizacionNueva() {
  const navigate = useNavigate();
  const catalogos = usarCatalogos();
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [lineas, setLineas] = useState<LineaForm[]>(() => [lineaVacia()]);
  const [aplicarImpuesto, setAplicarImpuesto] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cambiar = (campo: keyof Datos) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDatos((d) => ({ ...d, [campo]: e.target.value }));
    setErrores((x) => ({ ...x, [campo]: undefined }));
  };

  async function guardar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    const problemaLineas = validarLineas(lineas, catalogos);
    if (Object.keys(encontrados).length > 0 || problemaLineas) {
      setError(problemaLineas ?? 'Revisa los campos marcados.');
      return;
    }
    setGuardando(true);
    setError(null);
    try {
      const direccion = datos.direccion.trim();
      const { data } = await api.post<{ id: number }>('/cotizaciones/con-detalle', {
        cliente: {
          nombre: datos.nombre.trim(),
          correo: datos.correo.trim(),
          telefono: soloDigitos(datos.telefono),
          ...(direccion && { direccion }),
        },
        tipoServicio: datos.tipoServicio.trim(),
        ubicacion: datos.ubicacion.trim(),
        descripcion: datos.descripcion.trim(),
        aplicarImpuesto,
        items: aPayload(lineas),
      });
      navigate(`/admin/cotizaciones/${data.id}`);
    } catch (e) {
      setError(mensajeError(e));
      setGuardando(false);
    }
  }

  const campo = (id: keyof Datos, etiqueta: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label>
      {etiqueta}
      <input
        {...props} id={`nueva-${id}`} value={datos[id]} onChange={cambiar(id)}
        aria-invalid={!!errores[id]} aria-describedby={errores[id] ? `nueva-${id}-error` : undefined}
      />
      {errores[id] && <span className="error" id={`nueva-${id}-error`} style={{ display: 'block' }}>{errores[id]}</span>}
    </label>
  );

  return (
    <PaginaAdmin titulo="Nueva cotización con detalle">
      <p><Link to="/admin/cotizaciones">← Volver a cotizaciones</Link></p>
      {catalogos.cargando && <Cargando texto="Cargando servicios y materiales…" />}
      <Mensajes error={catalogos.error} />

      <form onSubmit={guardar} noValidate>
        <h3>Cliente</h3>
        <div className="formulario">
          {campo('nombre', 'Nombre *', { maxLength: 100, autoComplete: 'off' })}
          {campo('correo', 'Correo *', { type: 'email', maxLength: 120, autoComplete: 'off' })}
          {campo('telefono', 'Teléfono * (8 a 10 dígitos)', { type: 'tel', maxLength: 14, autoComplete: 'off' })}
          {campo('direccion', 'Dirección', { maxLength: 150 })}
        </div>

        <h3>Trabajo</h3>
        <div className="formulario">
          {campo('tipoServicio', 'Tipo de servicio *', { maxLength: 100, list: 'servicios-sugeridos' })}
          <datalist id="servicios-sugeridos">
            {catalogos.servicios.map((s) => <option key={s.id} value={s.nombre} />)}
          </datalist>
          {campo('ubicacion', 'Ubicación *', { maxLength: 150 })}
          <label className="completo">
            Descripción *
            <textarea
              id="nueva-descripcion" rows={3} maxLength={1000} value={datos.descripcion} onChange={cambiar('descripcion')}
              aria-invalid={!!errores.descripcion} aria-describedby={errores.descripcion ? 'nueva-descripcion-error' : undefined}
            />
            {errores.descripcion && <span className="error" id="nueva-descripcion-error" style={{ display: 'block' }}>{errores.descripcion}</span>}
          </label>
        </div>

        <h3>Líneas de la cotización</h3>
        <EditorLineas
          lineas={lineas} onChange={setLineas} catalogos={catalogos}
          aplicarImpuesto={aplicarImpuesto} onImpuesto={setAplicarImpuesto}
        />

        <Mensajes error={error} />
        <div className="barra">
          <button type="submit" disabled={guardando || catalogos.cargando}>{guardando ? 'Guardando…' : 'Crear cotización'}</button>
          <Link to="/admin/cotizaciones">Cancelar</Link>
        </div>
      </form>
    </PaginaAdmin>
  );
}

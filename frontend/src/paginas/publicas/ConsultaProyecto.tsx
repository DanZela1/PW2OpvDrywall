import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../servicios/cliente';
import ErrorCampo from '../../componentes/ErrorCampo';
import { mensajeError, ESTADOS_PROYECTO } from '../../tipos';
import { fechaHora as fecha } from '../../utils/formato';
import BotonEnviar from '../../componentes/BotonEnviar';

// Un paso de la línea de tiempo: cuándo cambió el estado y el comentario que dejó el equipo
interface Paso {
  estado: string;
  fecha: string;
  comentario: string | null;
}

// Lo que devuelve POST /proyectos/consulta (nunca incluye las notas internas)
interface ProyectoConsulta {
  codigo: string;
  estado: string;
  ultimaActualizacion?: string;
  historial?: Paso[];
  contacto?: string;
}

interface Datos {
  correo: string;
  codigo: string;
}
type Campo = keyof Datos;
type Errores = Partial<Record<Campo, string>>;

function validar(d: Datos): Errores {
  const e: Errores = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) e.correo = 'El email es requerido y debe ser válido.';
  if (!d.codigo.trim()) e.codigo = 'El código del proyecto es requerido.';
  return e;
}


export default function ConsultaProyecto() {
  // Los enlaces de los correos traen los datos:  /#/consulta?correo=...&codigo=...
  const [params] = useSearchParams();
  const [datos, setDatos] = useState<Datos>({
    correo: params.get('correo') ?? '',
    codigo: params.get('codigo') ?? '',
  });
  const [errores, setErrores] = useState<Errores>({});
  const [consultando, setConsultando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ProyectoConsulta | null>(null);

  const cambiar = (campo: Campo) => (ev: ChangeEvent<HTMLInputElement>) => {
    const valor = ev.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  // Si el enlace del correo trae el correo y el código, la consulta se hace sola al abrir la pantalla
  useEffect(() => {
    if (params.get('correo') && params.get('codigo')) void buscar(datos);
  }, []);

  async function consultar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    await buscar(datos);
  }

  async function buscar(datos: Datos) {
    const encontrados = validar(datos);
    setErrores(encontrados);
    setResultado(null);
    if (Object.keys(encontrados).length > 0) {
      setError('Revisa los campos marcados.');
      return;
    }

    setConsultando(true);
    setError(null);
    try {
      const { data } = await api.post<ProyectoConsulta>('/proyectos/consulta', {
        correo: datos.correo.trim(),
        codigo: datos.codigo.trim().toUpperCase(),
      });
      setResultado(data);
    } catch (e) {
      // Un 404 de la API llega aquí con su mensaje (por ejemplo, que no existe ese proyecto)
      setError(mensajeError(e));
    } finally {
      setConsultando(false);
    }
  }

  const etapaActual = resultado ? ESTADOS_PROYECTO.findIndex((s) => s === resultado.estado) : -1;
  // Del más reciente al más antiguo
  const pasos = [...(resultado?.historial ?? [])].reverse();

  return (
    <div className="main-reg">
      <div className="form-container">
        <h2>Consultar mi proyecto</h2>
        <form onSubmit={consultar} noValidate>
          <label htmlFor="consulta-correo">Email:</label>
          <input
            type="email" id="consulta-correo" name="correo" maxLength={120} autoComplete="email"
            value={datos.correo} onChange={cambiar('correo')}
            aria-invalid={!!errores.correo} aria-describedby="consulta-correo-error"
          />
          <ErrorCampo id="consulta-correo-error" texto={errores.correo} />

          <label htmlFor="consulta-codigo">Código del proyecto:</label>
          <input
            type="text" id="consulta-codigo" name="codigo" maxLength={20}
            value={datos.codigo} onChange={cambiar('codigo')}
            aria-invalid={!!errores.codigo} aria-describedby="consulta-codigo-error"
          />
          <ErrorCampo id="consulta-codigo-error" texto={errores.codigo} />

          <BotonEnviar cargando={consultando} textoCargando="Consultando…">Consultar</BotonEnviar>
          <p className={`form-status ${error ? 'status-error' : ''}`} role="status" aria-live="polite">
            {error}
          </p>
        </form>

        {resultado && (
          <div role="status" style={{ marginTop: 15, textAlign: 'center' }}>
            <p><strong>Código:</strong> {resultado.codigo}</p>
            <p><strong>Estado:</strong> {resultado.estado}</p>
            {resultado.ultimaActualizacion && <p><small>Última actualización: {fecha(resultado.ultimaActualizacion)}</small></p>}

            {/* Las tres etapas: las ya cumplidas en verde y la actual resaltada */}
            <ol style={{ display: 'flex', gap: 6, listStyle: 'none', padding: 0, margin: '12px 0' }}>
              {ESTADOS_PROYECTO.map((e, i) => (
                <li
                  key={e}
                  style={{
                    flex: 1, padding: '6px 4px', borderRadius: 6, fontSize: '.9rem',
                    background: i < etapaActual ? '#cfe8d5' : i === etapaActual ? '#1f3a5f' : '#eee',
                    color: i === etapaActual ? '#fff' : i < etapaActual ? '#1e6b34' : '#666',
                    fontWeight: i === etapaActual ? 600 : 400,
                  }}
                >
                  {e}
                </li>
              ))}
            </ol>

            {pasos.length > 0 && (
              <>
                <h3 style={{ margin: '16px 0 6px' }}>Avance</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, textAlign: 'left', borderLeft: '3px solid #1f3a5f' }}>
                  {pasos.map((p, i) => (
                    <li key={i} style={{ padding: '4px 0 10px 12px' }}>
                      <strong>{p.estado}</strong> <small>{fecha(p.fecha)}</small>
                      {p.comentario && <p style={{ margin: '2px 0 0' }}>{p.comentario}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {resultado.contacto && <p><small>¿Dudas? Escríbenos a {resultado.contacto}</small></p>}
          </div>
        )}
      </div>
    </div>
  );
}

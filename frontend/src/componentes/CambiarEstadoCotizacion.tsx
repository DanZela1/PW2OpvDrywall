import { useState, type FormEvent } from 'react';
import { api } from '../servicios/cliente';
import { mensajeError } from '../servicios/errores';
import { TRANSICIONES, type EstadoCotizacion } from '../tipos';
import { nombreEstado } from '../utils/formato';

interface Props {
  id: number;
  estado: EstadoCotizacion;
  total: number | null;
  /** Se llama después de un cambio correcto, con el texto para mostrar como aviso */
  onCambiado: (aviso: string) => void;
  onError: (error: string) => void;
}

// Formulario para cambiar el estado de una cotización desde su pantalla de detalle (PATCH /cotizaciones/:id/estado).
// Ofrece solo los estados permitidos por el flujo y un comentario opcional que se le envía al cliente por correo.
export default function CambiarEstadoCotizacion({ id, estado, total, onCambiado, onError }: Props) {
  const [nuevo, setNuevo] = useState<EstadoCotizacion | ''>('');
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);

  const opciones = TRANSICIONES[estado];
  const sinPrecio = !(Number(total) > 0);

  if (opciones.length === 0) {
    return <p><small>«{nombreEstado(estado)}» es un estado final: ya no se puede cambiar.</small></p>;
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nuevo) {
      onError('Elige el nuevo estado.');
      return;
    }
    if (nuevo === 'rechazada' && !window.confirm(`¿Seguro que quieres rechazar la cotización #${id}? El cliente recibirá un correo.`)) {
      return;
    }
    setEnviando(true);
    try {
      const { data } = await api.patch<{ proyecto: { codigo: string } | null }>(`/cotizaciones/${id}/estado`, {
        estado: nuevo,
        ...(comentario.trim() && { comentario: comentario.trim() }),
      });
      setNuevo('');
      setComentario('');
      onCambiado(
        `Estado cambiado de «${nombreEstado(estado)}» a «${nombreEstado(nuevo)}».` +
          (data.proyecto ? ` Se creó el proyecto ${data.proyecto.codigo}.` : ''),
      );
    } catch (err) {
      onError(mensajeError(err, 'No se pudo cambiar el estado.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="cambiar-estado" onSubmit={(e) => void enviar(e)}>
      <label>
        Pasar a
        <select value={nuevo} onChange={(e) => setNuevo(e.target.value as EstadoCotizacion | '')}>
          <option value="">Elige un estado…</option>
          {opciones.map((s) => {
            const bloqueada = s === 'aceptada' && sinPrecio;
            return (
              <option key={s} value={s} disabled={bloqueada}>
                {bloqueada ? `${nombreEstado(s)} (primero agrega precios)` : nombreEstado(s)}
              </option>
            );
          })}
        </select>
      </label>
      <label>
        Comentario para el cliente (opcional)
        <textarea value={comentario} maxLength={500} rows={2} onChange={(e) => setComentario(e.target.value)} />
      </label>
      <button type="submit" disabled={enviando || !nuevo}>{enviando ? 'Guardando…' : 'Cambiar estado'}</button>
    </form>
  );
}

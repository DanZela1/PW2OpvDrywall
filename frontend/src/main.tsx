import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '../../styles/main.less';
import './estilos/app.less';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Tras enviar un formulario con errores, lleva la vista al primer campo marcado en rojo
document.addEventListener('submit', (ev) => {
  const formulario = ev.target;
  if (!(formulario instanceof HTMLFormElement)) return;
  window.setTimeout(() => {
    const campo = formulario.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (campo) {
      campo.scrollIntoView({ block: 'center', behavior: 'smooth' });
      campo.focus({ preventScroll: true });
    }
  }, 60);
});

// Mensajes de validación del navegador en español (por defecto salen en el idioma del navegador,
// por ejemplo "Please fill out this field"). Se aplica a todos los formularios de la app.
type CampoValidable = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const esCampo = (el: EventTarget | null): el is CampoValidable =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;

function mensajeValidacion(campo: CampoValidable): string {
  const v = campo.validity;
  if (v.valueMissing) return campo instanceof HTMLSelectElement ? 'Selecciona una opción.' : 'Completa este campo.';
  if (v.typeMismatch && campo.type === 'email') return 'Escribe un correo válido, por ejemplo nombre@correo.com.';
  if (v.typeMismatch && campo.type === 'url') return 'Escribe una dirección web válida.';
  if (v.tooShort && !(campo instanceof HTMLSelectElement))
    return `Debe tener al menos ${campo.minLength} caracteres (ahora tiene ${campo.value.length}).`;
  if (v.tooLong && !(campo instanceof HTMLSelectElement)) return `No puede superar ${campo.maxLength} caracteres.`;
  if (v.rangeUnderflow && campo instanceof HTMLInputElement) return `El valor mínimo es ${campo.min}.`;
  if (v.rangeOverflow && campo instanceof HTMLInputElement) return `El valor máximo es ${campo.max}.`;
  if (v.stepMismatch || v.badInput) return 'Escribe un número válido.';
  if (v.patternMismatch) return campo.title || 'El formato no es válido.';
  return '';
}

document.addEventListener(
  'invalid',
  (ev) => {
    if (esCampo(ev.target)) ev.target.setCustomValidity(mensajeValidacion(ev.target));
  },
  true,
);
// Al corregir el campo se borra el mensaje para que el navegador lo vuelva a evaluar
const limpiarValidacion = (ev: Event) => {
  if (esCampo(ev.target)) ev.target.setCustomValidity('');
};
document.addEventListener('input', limpiarValidacion, true);
document.addEventListener('change', limpiarValidacion, true);

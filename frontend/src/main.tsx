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

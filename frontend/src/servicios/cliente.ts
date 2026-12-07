
import axios from 'axios';
import { cerrarSesion, obtenerToken } from './sesion';

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
});

// Agregar automáticamente el token JWT a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = obtenerToken();

    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      obtenerToken() &&
      !error.config?.url?.includes('/auth/login')
    ) {
      cerrarSesion();

      window.location.hash = '#/login';
    }

    return Promise.reject(error);
  }
);

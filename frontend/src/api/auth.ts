import api from "../lib/axios";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegistroPayload {
  nombre: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  usuario: {
    id: number;
    nombre: string;
    email: string;
    rol: "NUTRICIONISTA" | "ADMIN";
  };
}

export const loginApi = (data: LoginPayload) =>
  api.post<AuthResponse>("/auth/login", data).then((r) => r.data);

export const registroApi = (data: RegistroPayload) =>
  api.post("/auth/registro", data).then((r) => r.data);

export const confirmarCuentaApi = (token: string) =>
  api.post("/auth/confirmacion-cuenta", { token }).then((r) => r.data);

export const checkAuthApi = () =>
  api.get<AuthResponse>("/auth/check-auth-status").then((r) => r.data);

export const logoutApi = () => api.post("/auth/logout").then((r) => r.data);

export const getUsuariosApi = () =>
  api.get("/auth/usuarios").then((r) => r.data);

export const cambiarRolApi = (id: number, rol: string) =>
  api.patch(`/auth/usuarios/${id}/rol`, { rol }).then((r) => r.data);

export const getLogsApi = (page = 1, limit = 50) =>
  api.get(`/auth/logs?page=${page}&limit=${limit}`).then((r) => r.data);

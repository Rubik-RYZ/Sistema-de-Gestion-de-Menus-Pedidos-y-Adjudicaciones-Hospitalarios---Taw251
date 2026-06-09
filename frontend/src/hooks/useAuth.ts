import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  loginApi,
  registroApi,
  confirmarCuentaApi,
  getUsuariosApi,
  cambiarRolApi,
  getLogsApi,
} from "../api/auth";
import { useAuthContext } from "../context/AuthContext";

export function useLogin() {
  const { setAuth } = useAuthContext();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      // Única responsabilidad: Persistir el estado de la sesión global
      setAuth(data.token, data.usuario);
      toast.success(`¡Bienvenido, ${data.usuario.nombre}!`);
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || "Error al iniciar sesión.";
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}

export function useRegistro() {
  return useMutation({
    mutationFn: registroApi,
    onSuccess: () => {
      toast.success(
        "Registro exitoso. Revisa tu correo para confirmar tu cuenta.",
      );
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || "Error al registrarse.";
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}

export function useConfirmarCuenta(token: string) {
  return useQuery({
    queryKey: ["confirmar-cuenta", token],
    queryFn: () => confirmarCuentaApi(token),
    enabled: !!token,
    retry: false,
  });
}

export function useUsuarios() {
  const { usuario, isLoading } = useAuthContext();
  return useQuery({
    queryKey: ["usuarios"],
    queryFn: getUsuariosApi,
    enabled: !isLoading && !!usuario,
    retry: false,
  });
}

export function useCambiarRol() {
  return useMutation({
    mutationFn: ({ id, rol }: { id: number; rol: string }) =>
      cambiarRolApi(id, rol),
    onSuccess: () => toast.success("Rol actualizado correctamente."),
    onError: (error: any) => {
      const msg = error?.response?.data?.message || "Error al cambiar el rol.";
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    },
  });
}

export function useLogs(page = 1, limit = 50) {
  const { usuario, isLoading } = useAuthContext();

  return useQuery({
    queryKey: ["logs-acceso", page, limit],
    queryFn: () => getLogsApi(page, limit),
    enabled: !isLoading && !!usuario,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

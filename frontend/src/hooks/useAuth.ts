import { useMutation } from "@tanstack/react-query";
import { authenticateUser } from "../api/AuthAPI";

// Tipo de las credenciales
export interface LoginCredentials {
  identificador: string;
  password?: string;
}

export function useLogin() {
  // En producción esto iría a api/auth.ts
  return useMutation({
    mutationFn: authenticateUser,
    onSuccess: () => {
      // Setear tokens si los hubiera

      console.log("Login exitoso.");
    },
    onError: (error) => {
      console.log(error.message);
    },
  });
}

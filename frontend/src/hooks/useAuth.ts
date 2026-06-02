import { useMutation } from "@tanstack/react-query";

// Tipo de las credenciales
export interface LoginCredentials {
  identificador: string;
  password?: string;
}

export function useLogin() {
  // En producción esto iría a api/auth.ts
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      // Mock delay para simular carga
      return new Promise((resolve) => setTimeout(resolve, 800));
    },
    onSuccess: () => {
      // Setear tokens si los hubiera
      console.log("Login exitoso.");
    },
  });
}

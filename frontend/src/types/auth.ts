import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export type UserLoginForm = z.infer<typeof loginSchema>;
export type RolUsuario = "NUTRICIONISTA" | "ADMIN";

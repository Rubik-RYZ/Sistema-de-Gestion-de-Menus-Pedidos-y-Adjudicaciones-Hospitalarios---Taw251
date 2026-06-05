import api from "../lib/axios";
import { isAxiosError } from "axios";
import { type UserLoginForm } from "../types";

export async function authenticateUser(formData: UserLoginForm) {
  try {
    const url = "/auth/login";
    console.log("hola mundo");
    const { data } = await api.post<string>(url, formData);
    localStorage.setItem("token", data);
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      console.log("hola paput error");
      throw new Error(error.response.data.error);
    }
    throw new Error(
      "No se puedo conectar con el servidor. Intentalo mas tarde",
    );
  }
}

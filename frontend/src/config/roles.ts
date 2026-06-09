import {
  CalendarDaysIcon,
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CircleStackIcon,
  UsersIcon,
  ShieldCheckIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";
import { type RolUsuario } from "../types";

export interface MenuOption {
  ruta: string;
  etiqueta: string;
  Icono: any;
}

export interface RoleConfig {
  defaultRoute: string;
  menus: {
    section?: string;
    items: MenuOption[];
  }[];
}

export const ROLE_CONFIGS: Record<RolUsuario, RoleConfig> = {
  ADMIN: {
    defaultRoute: "/admin/usuarios",
    menus: [
      {
        items: [
          { ruta: "/menu", etiqueta: "Menú", Icono: CalendarDaysIcon },
          {
            ruta: "/pedidos",
            etiqueta: "Pedidos",
            Icono: ClipboardDocumentListIcon,
          },
          {
            ruta: "/contratos",
            etiqueta: "Contratos",
            Icono: DocumentTextIcon,
          },
          {
            ruta: "/planificacion",
            etiqueta: "Plan. Contrato",
            Icono: ChartBarIcon,
          },
          { ruta: "/catalogo", etiqueta: "Catálogo", Icono: CircleStackIcon },
          { ruta: "/preparaciones", etiqueta: "Recetario", Icono: BookOpenIcon },
        ],
      },
      {
        section: "ADMINISTRADOR",
        items: [
          { ruta: "/admin/usuarios", etiqueta: "Usuarios", Icono: UsersIcon },
          {
            ruta: "/admin/logs",
            etiqueta: "Logs de Acceso",
            Icono: ShieldCheckIcon,
          },
        ],
      },
    ],
  },
  NUTRICIONISTA: {
    defaultRoute: "/menu",
    menus: [
      {
        items: [
          { ruta: "/menu", etiqueta: "Menú", Icono: CalendarDaysIcon },
          {
            ruta: "/pedidos",
            etiqueta: "Pedidos",
            Icono: ClipboardDocumentListIcon,
          },
          {
            ruta: "/contratos",
            etiqueta: "Contratos",
            Icono: DocumentTextIcon,
          },
          {
            ruta: "/planificacion",
            etiqueta: "Plan. Contrato",
            Icono: ChartBarIcon,
          },
          { ruta: "/catalogo", etiqueta: "Catálogo", Icono: CircleStackIcon },
          { ruta: "/preparaciones", etiqueta: "Recetario", Icono: BookOpenIcon },
        ],
      },
    ],
  },
};

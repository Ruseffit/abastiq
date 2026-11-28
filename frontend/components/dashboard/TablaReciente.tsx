// components/dashboard/TablaReciente.tsx
import type { ReactNode } from "react";

export type BadgeVariant =
  | "critica"
  | "alta"
  | "media"
  | "baja"
  | "activo"
  | "inactivo"
  | "pendiente"
  | "aprobado"
  | "rechazado"
  | "entregado"
  | "en_proceso"
  | "default";

const badgeClasses: Record<BadgeVariant, string> = {
  critica:    "bg-red-100 text-red-700 border border-red-200",
  alta:       "bg-orange-100 text-orange-700 border border-orange-200",
  media:      "bg-yellow-100 text-yellow-700 border border-yellow-200",
  baja:       "bg-blue-100 text-blue-700 border border-blue-200",
  activo:     "bg-emerald-100 text-emerald-700 border border-emerald-200",
  inactivo:   "bg-gray-100 text-gray-500 border border-gray-200",
  pendiente:  "bg-yellow-100 text-yellow-700 border border-yellow-200",
  aprobado:   "bg-emerald-100 text-emerald-700 border border-emerald-200",
  rechazado:  "bg-red-100 text-red-700 border border-red-200",
  entregado:  "bg-blue-100 text-blue-700 border border-blue-200",
  en_proceso: "bg-purple-100 text-purple-700 border border-purple-200",
  default:    "bg-gray-100 text-gray-600 border border-gray-200",
};

/** Comprueba si una clave es un BadgeVariant válido */
function isBadgeVariant(str: string): str is BadgeVariant {
  return Object.prototype.hasOwnProperty.call(badgeClasses, str);
}

export interface TablaColumna {
  key: string;
  header: string;
  badge?: boolean;
  badgeMap?: Record<string, BadgeVariant>;
  render?: (value: unknown, row: Record<string, unknown>) => ReactNode;
}

interface TablaRecienteProps {
  columnas: TablaColumna[];
  filas: Record<string, unknown>[];
  emptyMessage?: string;
}

function Badge({ texto, variante }: { texto: string; variante: BadgeVariant }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClasses[variante]}`}
    >
      {texto}
    </span>
  );
}

export default function TablaReciente({
  columnas,
  filas,
  emptyMessage = "Sin datos disponibles",
}: TablaRecienteProps) {
  if (filas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <svg
          className="w-10 h-10 mb-3 text-gray-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 17v-2m3 2v-4m3 4v-6M5 20h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2z"
          />
        </svg>
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            {columnas.map((col) => (
              <th
                key={col.key}
                className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr
              key={i}
              className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
            >
              {columnas.map((col) => {
                const val = fila[col.key];

                if (col.render) {
                  return (
                    <td key={col.key} className="py-3 px-4">
                      {col.render(val, fila)}
                    </td>
                  );
                }

                if (col.badge) {
                  const rawStr = String(val ?? "");
                  // Primero intentar el badgeMap explícito, luego normalizar el string
                  const mapped = col.badgeMap?.[rawStr];
                  const normalized = rawStr.toLowerCase().replace(/\s/g, "_");
                  const variante: BadgeVariant =
                    mapped ?? (isBadgeVariant(normalized) ? normalized : "default");
                  return (
                    <td key={col.key} className="py-3 px-4">
                      <Badge texto={rawStr} variante={variante} />
                    </td>
                  );
                }

                return (
                  <td key={col.key} className="py-3 px-4 text-gray-700">
                    {String(val ?? "—")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

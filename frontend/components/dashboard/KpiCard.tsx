// components/dashboard/KpiCard.tsx
import type { ReactNode } from "react";

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  /** Color variant for the icon badge */
  variant?: "default" | "alert" | "success" | "warning";
  /** Alias accepted per task spec */
  color?: "default" | "alert" | "success" | "warning";
  /** Secondary line under the label */
  sublabel?: string;
  /** Alias accepted per task spec */
  subtext?: string;
}

const variantStyles: Record<
  NonNullable<KpiCardProps["variant"]>,
  string
> = {
  default: "bg-[#0F6E56] text-white",
  alert:   "bg-[#E24B4A] text-white",
  success: "bg-[#1D9E75] text-white",
  warning: "bg-[#F59E0B] text-white",
};

export default function KpiCard({
  label,
  value,
  icon,
  variant,
  color,
  sublabel,
  subtext,
}: KpiCardProps) {
  // color is a task-spec alias for variant; variant takes precedence
  const resolvedVariant = variant ?? color ?? "default";
  const resolvedSub = sublabel ?? subtext;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 min-w-0">
      <div
        className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${variantStyles[resolvedVariant]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-gray-800 leading-none">{value}</p>
        <p className="text-sm text-gray-500 mt-1 truncate">{label}</p>
        {resolvedSub && (
          <p className="text-xs text-gray-400 mt-0.5">{resolvedSub}</p>
        )}
      </div>
    </div>
  );
}

import type { PropsWithChildren } from "react";

type BadgeVariant = "neutral" | "success" | "warning" | "danger" | "info";

function classes(variant: BadgeVariant) {
  switch (variant) {
    case "success":
      return "bg-green-50 text-green-700 ring-1 ring-green-200";
    case "warning":
      return "bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200";
    case "danger":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";
    case "info":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    default:
      return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
  }
}

export default function Badge({ children, variant = "neutral", className = "" }: PropsWithChildren<{ variant?: BadgeVariant; className?: string }>) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${classes(variant)} ${className}`}>{children}</span>;
}

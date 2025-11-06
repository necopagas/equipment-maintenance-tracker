import type { PropsWithChildren } from "react";

export function Table({ children, className = "" }: PropsWithChildren<{ className?: string }>) {
  return <div className={`overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function THead({ children }: PropsWithChildren) {
  return <div className="grid bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">{children}</div>;
}

export function TRows({ children }: PropsWithChildren) {
  return <ul>{children}</ul>;
}

export function TRow({ children, className = "" }: PropsWithChildren<{ className?: string }>) {
  return <li className={`grid items-center gap-2 border-t px-3 py-2 text-sm hover:bg-gray-50 ${className}`}>{children}</li>;
}

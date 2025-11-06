import type { SelectHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string };

export default function Select({ label, hint, className = "", children, ...rest }: SelectProps) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-sm font-medium text-gray-800">{label}</div>}
      <select
        className={`w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
        {...rest}
      >
        {children}
      </select>
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </label>
  );
}

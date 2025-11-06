import type { InputHTMLAttributes, PropsWithChildren } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string };

export function Input({ label, hint, className = "", ...rest }: InputProps) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-sm font-medium text-gray-800">{label}</div>}
      <input
        className={`w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
        {...rest}
      />
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </label>
  );
}

type TextareaProps = PropsWithChildren<React.TextareaHTMLAttributes<HTMLTextAreaElement>> & { label?: string; hint?: string };

export function Textarea({ label, hint, className = "", ...rest }: TextareaProps) {
  return (
    <label className="block">
      {label && <div className="mb-1 text-sm font-medium text-gray-800">{label}</div>}
      <textarea
        className={`w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
        {...rest}
      />
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </label>
  );
}

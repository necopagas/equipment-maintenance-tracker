import type { HTMLAttributes, PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{
  className?: string;
  rounded?: boolean;
}> & HTMLAttributes<HTMLDivElement>;

export default function Card({ children, className = "", rounded = true, ...rest }: CardProps) {
  const base = `bg-white ${rounded ? "rounded-xl" : "rounded"} border border-gray-200 shadow-sm`;
  return (
    <div className={`${base} ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: PropsWithChildren<{ className?: string }>) {
  return <div className={`px-4 py-3 border-b bg-gray-50 text-sm font-medium ${className}`}>{children}</div>;
}

export function CardBody({ children, className = "" }: PropsWithChildren<{ className?: string }>) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}

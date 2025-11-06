"use client";

import Link from "next/link";
import type { ComponentProps, PropsWithChildren } from "react";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function baseClasses(size: Size) {
  const sizes: Record<Size, string> = {
    sm: "px-2.5 py-1.5 text-sm",
    md: "px-3.5 py-2 text-sm",
    lg: "px-4.5 py-2.5 text-base",
  };
  return cx(
    "inline-flex items-center gap-2 rounded transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed",
    sizes[size]
  );
}

function variantClasses(variant: Variant) {
  switch (variant) {
    case "primary":
      return "bg-blue-600 text-white hover:bg-blue-700";
    case "secondary":
      return "bg-gray-900 text-white hover:bg-black";
    case "outline":
      return "border border-gray-300 hover:bg-gray-50";
    case "danger":
      return "bg-red-600 text-white hover:bg-red-700";
    case "ghost":
      return "hover:bg-gray-100";
    default:
      return "";
  }
}

type ButtonProps = PropsWithChildren<
  {
    variant?: Variant;
    size?: Size;
    className?: string;
    href?: string;
    asChild?: boolean;
  } & ComponentProps<"button">
>;

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  href,
  ...rest
}: ButtonProps) {
  const classes = cx(baseClasses(size), variantClasses(variant), className);

  if (href) {
    return (
      <Link href={href} className={classes} prefetch>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;

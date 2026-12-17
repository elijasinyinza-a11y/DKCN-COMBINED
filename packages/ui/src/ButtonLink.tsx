import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "dark" | "outline-light" | "outline-dark";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-[#c91f32] text-white hover:bg-[#a91828]",
  dark: "bg-[#090909] text-white hover:bg-[#292929]",
  "outline-light": "border border-white/65 text-white hover:border-white hover:bg-white/10",
  "outline-dark": "border border-[#090909] text-[#090909] hover:bg-[#090909] hover:text-white",
};

export type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

/** Class names for a button-styled link, for use with a router's own Link. */
export function buttonClasses(variant: ButtonVariant = "primary", className?: string): string {
  return cn(
    "inline-flex min-h-11 items-center justify-center rounded-sm px-6 py-3 text-[13px] font-bold uppercase tracking-[0.08em] no-underline transition-colors",
    variants[variant],
    className,
  );
}

/**
 * A link styled as a button. Kept framework-agnostic (a plain <a>) so it can
 * be reused outside Next.js; apps can wrap it with their own router link.
 */
export function ButtonLink({ variant = "primary", className, children, ...rest }: ButtonLinkProps) {
  return (
    <a
      className={buttonClasses(variant, className)}
      {...rest}
    >
      {children}
    </a>
  );
}

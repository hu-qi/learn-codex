import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return <div className={`rounded-lg border border-[var(--color-border)] p-4 ${className}`}>{children}</div>;
}

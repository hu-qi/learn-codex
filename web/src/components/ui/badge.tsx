import { cn } from "@/lib/utils";

interface BadgeProps {
  label: string;
  color?: string;
}

export function Badge({ label, color }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", color ? "" : "bg-[var(--color-border)]")} style={color ? { backgroundColor: `${color}20`, color } : undefined}>
      {label}
    </span>
  );
}

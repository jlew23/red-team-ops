import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const statusMap: Record<string, { bg: string; text: string }> = {
  idle: { bg: "bg-muted", text: "text-muted-foreground" },
  scanning: { bg: "bg-neon-cyan/10", text: "text-neon-cyan" },
  exploiting: { bg: "bg-primary/10", text: "text-primary" },
  escalating: { bg: "bg-neon-amber/10", text: "text-neon-amber" },
  reporting: { bg: "bg-neon-green/10", text: "text-neon-green" },
  critical: { bg: "bg-primary/10", text: "text-primary" },
  high: { bg: "bg-neon-amber/10", text: "text-neon-amber" },
  medium: { bg: "bg-neon-amber/10", text: "text-neon-amber" },
  low: { bg: "bg-neon-green/10", text: "text-neon-green" },
  info: { bg: "bg-neon-cyan/10", text: "text-neon-cyan" },
  "in-scope": { bg: "bg-neon-green/10", text: "text-neon-green" },
  "out-of-scope": { bg: "bg-primary/10", text: "text-primary" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusMap[status] || statusMap.idle;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-display tracking-wider uppercase",
        config.bg,
        config.text,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.text.replace("text-", "bg-"))} />
      {status}
    </span>
  );
}

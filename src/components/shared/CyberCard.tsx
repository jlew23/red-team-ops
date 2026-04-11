import { cn } from "@/lib/utils";

interface CyberCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: "red" | "cyan" | "green";
}

export function CyberCard({ children, className, glowColor }: CyberCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-4 cyber-border relative overflow-hidden",
        glowColor === "red" && "border-primary/30",
        glowColor === "cyan" && "border-accent/30",
        glowColor === "green" && "border-secondary/30",
        className
      )}
    >
      {children}
    </div>
  );
}

import { CyberCard } from "@/components/shared/CyberCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAgentsQuery, useTargetsQuery } from "@/hooks/use-engagement-api";
import { Badge } from "@/components/ui/badge";

const phaseColors: Record<string, string> = {
  recon: "text-neon-cyan",
  enumeration: "text-neon-amber",
  exploitation: "text-primary",
  "post-exploitation": "text-neon-purple",
  complete: "text-neon-green",
};

export default function Targets() {
  const { data: targets = [], isPending, error } = useTargetsQuery();
  const { data: agents = [] } = useAgentsQuery();

  if (isPending) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          TARGET & SCOPE MANAGEMENT
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground font-mono">Loading targets…</p>
        </CyberCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          TARGET & SCOPE MANAGEMENT
        </h1>
        <CyberCard>
          <p className="text-sm text-primary">{(error as Error).message}</p>
        </CyberCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
        TARGET & SCOPE MANAGEMENT
      </h1>

      <div className="space-y-4">
        {targets.map((target) => (
          <CyberCard key={target.id} glowColor={target.status === "in-scope" ? "cyan" : undefined}>
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-display text-sm text-foreground">{target.hostname}</span>
                  <span className="text-xs text-muted-foreground font-mono">{target.ip}</span>
                  <StatusBadge status={target.status} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground">OS: {target.os}</span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className={`text-xs font-display ${phaseColors[target.phase]}`}>
                    Phase: {target.phase.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {target.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                  ))}
                </div>
              </div>

              {/* Ports */}
              <div className="shrink-0">
                <p className="text-xs text-muted-foreground mb-1 font-display">OPEN PORTS</p>
                <div className="flex gap-1">
                  {target.ports.map((p) => (
                    <span key={p.port} className="px-1.5 py-0.5 text-xs rounded bg-muted border border-border text-accent">
                      {p.port}
                    </span>
                  ))}
                  {target.ports.length === 0 && (
                    <span className="text-xs text-muted-foreground">None scanned</span>
                  )}
                </div>
              </div>

              {/* Risk */}
              <div className="shrink-0 text-center">
                <p className="text-xs text-muted-foreground font-display">RISK</p>
                <p className={`text-2xl font-display ${
                  target.risk > 80 ? "text-primary" : target.risk > 50 ? "text-neon-amber" : "text-neon-green"
                }`}>
                  {target.risk}
                </p>
              </div>

              {/* Assigned agents */}
              <div className="shrink-0">
                <p className="text-xs text-muted-foreground mb-1 font-display">AGENTS</p>
                <div className="flex gap-1">
                  {target.assignedAgents.map((aid) => {
                    const a = agents.find((ag) => ag.id === aid);
                    return a ? (
                      <span key={aid} className="text-lg" title={a.codename}>{a.avatar}</span>
                    ) : null;
                  })}
                  {target.assignedAgents.length === 0 && (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                </div>
              </div>
            </div>
          </CyberCard>
        ))}
      </div>
    </div>
  );
}

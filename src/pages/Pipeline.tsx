import { CyberCard } from "@/components/shared/CyberCard";
import { useTargetsQuery } from "@/hooks/use-engagement-api";

const phases = ["recon", "enumeration", "exploitation", "post-exploitation", "complete"];
const phaseLabels: Record<string, string> = {
  recon: "RECON",
  enumeration: "ENUM",
  exploitation: "EXPLOIT",
  "post-exploitation": "POST-EX",
  complete: "DONE",
};
const phaseColors: Record<string, string> = {
  recon: "border-neon-cyan bg-neon-cyan/5",
  enumeration: "border-neon-amber bg-neon-amber/5",
  exploitation: "border-primary bg-primary/5",
  "post-exploitation": "border-neon-purple bg-neon-purple/5",
  complete: "border-neon-green bg-neon-green/5",
};
const phaseText: Record<string, string> = {
  recon: "text-neon-cyan",
  enumeration: "text-neon-amber",
  exploitation: "text-primary",
  "post-exploitation": "text-neon-purple",
  complete: "text-neon-green",
};

export default function Pipeline() {
  const { data: targets = [], isPending, error } = useTargetsQuery();
  const inScope = targets.filter((t) => t.status === "in-scope");

  if (isPending) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          ENGAGEMENT PIPELINE
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground font-mono">Loading pipeline…</p>
        </CyberCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          ENGAGEMENT PIPELINE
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
        ENGAGEMENT PIPELINE
      </h1>

      {/* Progress overview */}
      <CyberCard>
        <div className="flex gap-2">
          {phases.map((phase) => {
            const count = inScope.filter((t) => t.phase === phase).length;
            return (
              <div key={phase} className="flex-1 text-center">
                <div className={`py-2 rounded border ${phaseColors[phase]}`}>
                  <p className={`text-lg font-display ${phaseText[phase]}`}>{count}</p>
                  <p className="text-xs text-muted-foreground">{phaseLabels[phase]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CyberCard>

      {/* Kanban-style columns */}
      <div className="grid grid-cols-5 gap-3 min-h-[400px]">
        {phases.map((phase) => (
          <div key={phase} className="space-y-2">
            <div className={`text-center py-1.5 rounded border ${phaseColors[phase]}`}>
              <span className={`text-xs font-display ${phaseText[phase]}`}>{phaseLabels[phase]}</span>
            </div>
            {inScope
              .filter((t) => t.phase === phase)
              .map((target) => (
                <CyberCard key={target.id} className="!p-3">
                  <p className="text-xs font-display text-foreground">{target.hostname}</p>
                  <p className="text-xs text-muted-foreground font-mono">{target.ip}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className={`text-xs ${
                      target.risk > 80 ? "text-primary" : target.risk > 50 ? "text-neon-amber" : "text-neon-green"
                    }`}>
                      Risk: {target.risk}
                    </span>
                    <div className="flex gap-0.5">
                      {target.ports.slice(0, 3).map((p) => (
                        <span key={p.port} className="text-xs text-muted-foreground">
                          :{p.port}
                        </span>
                      ))}
                    </div>
                  </div>
                </CyberCard>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

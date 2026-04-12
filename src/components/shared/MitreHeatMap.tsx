import { useMemo } from "react";
import { useFindingsQuery } from "@/hooks/use-engagement-api";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// MITRE ATT&CK tactics and techniques relevant to pentesting
const mitreTactics = [
  {
    id: "TA0043",
    name: "Reconnaissance",
    techniques: [
      { id: "T1595", name: "Active Scanning" },
      { id: "T1592", name: "Gather Victim Host Info" },
      { id: "T1589", name: "Gather Victim Identity Info" },
    ],
  },
  {
    id: "TA0001",
    name: "Initial Access",
    techniques: [
      { id: "T1190", name: "Exploit Public-Facing App" },
      { id: "T1078", name: "Valid Accounts" },
      { id: "T1133", name: "External Remote Services" },
    ],
  },
  {
    id: "TA0002",
    name: "Execution",
    techniques: [
      { id: "T1059", name: "Command & Scripting Interpreter" },
      { id: "T1203", name: "Exploitation for Client Exec" },
      { id: "T1047", name: "WMI" },
    ],
  },
  {
    id: "TA0003",
    name: "Persistence",
    techniques: [
      { id: "T1078.001", name: "Default Accounts" },
      { id: "T1053", name: "Scheduled Task/Job" },
      { id: "T1136", name: "Create Account" },
    ],
  },
  {
    id: "TA0004",
    name: "Privilege Escalation",
    techniques: [
      { id: "T1548", name: "Abuse Elevation Control" },
      { id: "T1068", name: "Exploitation for Priv Esc" },
      { id: "T1574", name: "Hijack Execution Flow" },
    ],
  },
  {
    id: "TA0008",
    name: "Lateral Movement",
    techniques: [
      { id: "T1210", name: "Exploitation of Remote Services" },
      { id: "T1021", name: "Remote Services" },
      { id: "T1080", name: "Taint Shared Content" },
    ],
  },
];

// Map findings MITRE IDs to technique IDs
function extractTechniqueId(mitre: string): string {
  const match = mitre.match(/T\d+(\.\d+)?/);
  return match ? match[0] : "";
}

const severityWeight: Record<string, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0,
};

export function MitreHeatMap() {
  const { data: findings = [], isPending, error } = useFindingsQuery();

  const techniqueHits = useMemo(() => {
    const hits: Record<string, { count: number; maxSeverity: string; findings: string[] }> = {};
    findings.forEach((f) => {
      const tid = extractTechniqueId(f.mitre);
      if (!tid) return;
      if (!hits[tid]) hits[tid] = { count: 0, maxSeverity: "info", findings: [] };
      hits[tid].count++;
      hits[tid].findings.push(f.title);
      if (severityWeight[f.severity] > severityWeight[hits[tid].maxSeverity]) {
        hits[tid].maxSeverity = f.severity;
      }
    });
    return hits;
  }, [findings]);

  if (isPending) {
    return (
      <p className="text-xs text-muted-foreground font-mono py-8 text-center">Loading MITRE data…</p>
    );
  }

  if (error) {
    return (
      <p className="text-xs text-primary py-8 text-center">{(error as Error).message}</p>
    );
  }

  function getCellColor(techId: string) {
    const hit = techniqueHits[techId];
    if (!hit) return "bg-muted/20";
    switch (hit.maxSeverity) {
      case "critical": return "bg-primary/80 shadow-[0_0_8px_hsl(var(--primary)/0.5)]";
      case "high": return "bg-neon-amber/70";
      case "medium": return "bg-neon-amber/40";
      case "low": return "bg-neon-green/40";
      default: return "bg-accent/30";
    }
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Header */}
          <div className="flex gap-1 mb-3">
            <div className="w-32 shrink-0" />
            <div className="flex-1 text-center text-[9px] font-display text-muted-foreground tracking-wider">
              TECHNIQUES →
            </div>
          </div>

          {/* Rows */}
          <div className="space-y-1">
            {mitreTactics.map((tactic) => (
              <div key={tactic.id} className="flex gap-1 items-stretch">
                <div className="w-32 shrink-0 flex items-center pr-2">
                  <div>
                    <p className="text-[9px] font-display text-accent tracking-wider leading-tight">
                      {tactic.name.toUpperCase()}
                    </p>
                    <p className="text-[8px] text-muted-foreground">{tactic.id}</p>
                  </div>
                </div>
                <div className="flex-1 grid grid-cols-3 gap-1">
                  {tactic.techniques.map((tech) => {
                    const hit = techniqueHits[tech.id];
                    return (
                      <Tooltip key={tech.id}>
                        <TooltipTrigger asChild>
                          <div
                            className={`rounded px-2 py-2 cursor-default transition-all hover:scale-105 ${getCellColor(tech.id)}`}
                          >
                            <p className="text-[8px] font-display text-foreground/90 leading-tight">
                              {tech.name}
                            </p>
                            <p className="text-[7px] text-muted-foreground mt-0.5">{tech.id}</p>
                            {hit && (
                              <p className="text-[8px] font-bold text-foreground mt-1">
                                {hit.count} hit{hit.count > 1 ? "s" : ""}
                              </p>
                            )}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[200px]">
                          <p className="font-display text-xs">{tech.name}</p>
                          <p className="text-[10px] text-muted-foreground">{tech.id}</p>
                          {hit ? (
                            <div className="mt-1 space-y-0.5">
                              {hit.findings.map((f, i) => (
                                <p key={i} className="text-[10px] text-foreground">• {f}</p>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[10px] text-muted-foreground mt-1">No findings</p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/30">
            <span className="text-[9px] text-muted-foreground font-display">SEVERITY:</span>
            {[
              { label: "CRITICAL", cls: "bg-primary/80" },
              { label: "HIGH", cls: "bg-neon-amber/70" },
              { label: "MEDIUM", cls: "bg-neon-amber/40" },
              { label: "LOW", cls: "bg-neon-green/40" },
              { label: "NONE", cls: "bg-muted/20" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded ${l.cls}`} />
                <span className="text-[8px] text-muted-foreground">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

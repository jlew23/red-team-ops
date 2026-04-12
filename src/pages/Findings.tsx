import { useState } from "react";
import { CyberCard } from "@/components/shared/CyberCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useFindingsQuery } from "@/hooks/use-engagement-api";
import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

export default function Findings() {
  const { data: findings = [], isPending, error } = useFindingsQuery();
  const [selected, setSelected] = useState<string | null>(null);
  const finding = findings.find((f) => f.id === selected);

  if (isPending) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          FINDINGS & REPORTING
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground font-mono">Loading findings…</p>
        </CyberCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          FINDINGS & REPORTING
        </h1>
        <CyberCard>
          <p className="text-sm text-primary">{(error as Error).message}</p>
        </CyberCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          FINDINGS & REPORTING
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs" onClick={() => toast.success("Markdown report generated")}>
            <FileText className="h-3 w-3 mr-1" /> Export MD
          </Button>
          <Button size="sm" className="text-xs" onClick={() => toast.success("OSCP-style PDF report generated")}>
            <Download className="h-3 w-3 mr-1" /> Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Findings list */}
        <div className="lg:col-span-1 space-y-2">
          {findings.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelected(f.id)}
              className={`w-full text-left p-3 rounded border transition-all ${
                selected === f.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-accent/50"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <StatusBadge status={f.severity} />
                <span className="text-xs text-muted-foreground">{f.agent}</span>
              </div>
              <p className="text-xs text-foreground">{f.title}</p>
              <p className="text-xs text-muted-foreground">{f.cve} · {f.target}</p>
            </button>
          ))}
        </div>

        {/* Finding detail */}
        <div className="lg:col-span-2">
          {finding ? (
            <CyberCard>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display text-foreground">{finding.title}</h2>
                  <StatusBadge status={finding.severity} />
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">CVE:</span>
                    <span className="ml-2 text-accent">{finding.cve}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Target:</span>
                    <span className="ml-2 text-foreground">{finding.target}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Agent:</span>
                    <span className="ml-2 text-foreground">{finding.agent}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">MITRE:</span>
                    <span className="ml-2 text-neon-amber">{finding.mitre}</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-display text-accent mb-2">DESCRIPTION</h3>
                  <p className="text-xs text-foreground">{finding.description}</p>
                </div>
                <div>
                  <h3 className="text-xs font-display text-accent mb-2">PROOF OF CONCEPT</h3>
                  <pre className="text-xs text-neon-green bg-muted/50 p-3 rounded border border-border overflow-x-auto font-mono whitespace-pre-wrap">
                    {finding.proof}
                  </pre>
                </div>
              </div>
            </CyberCard>
          ) : (
            <CyberCard className="flex items-center justify-center min-h-[300px]">
              <p className="text-sm text-muted-foreground">Select a finding to view details</p>
            </CyberCard>
          )}
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeMouseHandler,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { mockTargets, mockFindings, mockAgents } from "@/lib/mock-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/StatusBadge";

interface AttackStep {
  id: string;
  from: string;
  to: string;
  technique: string;
  finding?: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
}

// Simulated attack chains derived from findings and targets
const attackSteps: AttackStep[] = [
  {
    id: "s1",
    from: "attacker",
    to: "t3",
    technique: "T1595 – Active Scanning",
    severity: "info",
  },
  {
    id: "s2",
    from: "t3",
    to: "t3-shell",
    technique: "T1190 – Shellshock RCE",
    finding: "f3",
    severity: "high",
  },
  {
    id: "s3",
    from: "attacker",
    to: "t2",
    technique: "T1595 – Active Scanning",
    severity: "info",
  },
  {
    id: "s4",
    from: "t2",
    to: "t2-shell",
    technique: "T1059 – Samba Command Injection",
    finding: "f2",
    severity: "critical",
  },
  {
    id: "s5",
    from: "t2-shell",
    to: "t2-root",
    technique: "T1548 – SUID Binary Exploit",
    severity: "high",
  },
  {
    id: "s6",
    from: "t2-root",
    to: "t1",
    technique: "T1021 – Lateral Movement via SMB",
    severity: "medium",
  },
  {
    id: "s7",
    from: "attacker",
    to: "t1",
    technique: "T1595 – Active Scanning",
    severity: "info",
  },
  {
    id: "s8",
    from: "t1",
    to: "t1-system",
    technique: "T1210 – EternalBlue RCE",
    finding: "f1",
    severity: "critical",
  },
  {
    id: "s9",
    from: "t2-shell",
    to: "t4",
    technique: "T1046 – Network Discovery",
    severity: "info",
  },
];

const sevColors: Record<string, string> = {
  critical: "hsl(0 72% 51%)",
  high: "hsl(38 90% 50%)",
  medium: "hsl(38 70% 45%)",
  low: "hsl(160 60% 42%)",
  info: "hsl(200 60% 50%)",
};

const baseNodeStyle = {
  background: "hsl(220 15% 8%)",
  border: "1px solid hsl(220 15% 16%)",
  borderRadius: "8px",
  padding: "8px 14px",
  fontSize: "10px",
  fontFamily: "'Playfair Display', serif",
  color: "hsl(220 10% 85%)",
  cursor: "pointer",
};

export function AttackPathGraph() {
  const [selectedStep, setSelectedStep] = useState<AttackStep | null>(null);

  const { nodes, edges } = useMemo(() => {
    const n: Node[] = [];
    const e: Edge[] = [];

    // Attacker origin node
    n.push({
      id: "attacker",
      position: { x: 0, y: 140 },
      data: {
        label: (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 16 }}>💀</div>
            <div style={{ color: "hsl(0 72% 51%)", fontWeight: 700, fontSize: 11 }}>ATTACKER</div>
          </div>
        ),
      },
      style: { ...baseNodeStyle, borderColor: "hsl(0 72% 51% / 0.6)", minWidth: 100 },
      sourcePosition: Position.Right,
    });

    // Target nodes (column 1)
    const inScope = mockTargets.filter((t) => t.status === "in-scope");
    inScope.forEach((t, i) => {
      n.push({
        id: t.id,
        position: { x: 200, y: i * 110 },
        data: {
          label: (
            <div>
              <div style={{ color: "hsl(200 60% 50%)", fontWeight: 600, fontSize: 11 }}>{t.hostname}</div>
              <div style={{ color: "hsl(220 10% 50%)", fontSize: 9 }}>{t.ip}</div>
            </div>
          ),
        },
        style: { ...baseNodeStyle, borderColor: "hsl(200 60% 50% / 0.4)", minWidth: 110 },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });
    });

    // Shell/access nodes (column 2)
    const accessNodes: Record<string, { label: string; y: number; color: string }> = {
      "t3-shell": { label: "USER SHELL\nshocker.htb", y: 0, color: "hsl(38 90% 50%)" },
      "t2-shell": { label: "USER SHELL\nlame.htb", y: 110, color: "hsl(38 90% 50%)" },
      "t2-root": { label: "ROOT ACCESS\nlame.htb", y: 220, color: "hsl(0 72% 51%)" },
      "t1-system": { label: "SYSTEM SHELL\nblue.htb", y: 330, color: "hsl(0 72% 51%)" },
    };

    Object.entries(accessNodes).forEach(([id, cfg]) => {
      n.push({
        id,
        position: { x: 460, y: cfg.y },
        data: {
          label: (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 12 }}>{cfg.color.includes("72%") ? "🔓" : "⚠️"}</div>
              <div style={{ color: cfg.color, fontWeight: 700, fontSize: 9, whiteSpace: "pre-line" }}>
                {cfg.label}
              </div>
            </div>
          ),
        },
        style: { ...baseNodeStyle, borderColor: cfg.color + "80", minWidth: 110 },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      });
    });

    // Edges from attack steps
    attackSteps.forEach((step) => {
      e.push({
        id: step.id,
        source: step.from,
        target: step.to,
        label: step.technique.split(" – ")[1] || step.technique,
        labelStyle: {
          fill: sevColors[step.severity],
          fontSize: 8,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 500,
        },
        labelBgStyle: { fill: "hsl(220 15% 6%)", fillOpacity: 0.9 },
        labelBgPadding: [4, 2] as [number, number],
        labelBgBorderRadius: 4,
        style: { stroke: sevColors[step.severity] + "80", strokeWidth: step.finding ? 2 : 1 },
        markerEnd: { type: MarkerType.ArrowClosed, color: sevColors[step.severity] },
        animated: step.severity === "critical",
        data: { step },
      });
    });

    return { nodes: n, edges: e };
  }, []);

  const onEdgeClick = useCallback((_event: React.MouseEvent, edge: Edge) => {
    const step = (edge.data as { step: AttackStep })?.step;
    if (step) setSelectedStep(step);
  }, []);

  const finding = selectedStep?.finding
    ? mockFindings.find((f) => f.id === selectedStep.finding)
    : null;

  return (
    <>
      <div className="h-[420px] w-full rounded-lg overflow-hidden border border-border">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          proOptions={{ hideAttribution: true }}
          nodesDraggable={true}
          nodesConnectable={false}
          zoomOnScroll={false}
          panOnDrag={true}
          minZoom={0.4}
          maxZoom={1.5}
          onEdgeClick={onEdgeClick}
        >
          <Background color="hsl(220 15% 16% / 0.3)" gap={20} />
          <Controls
            showInteractive={false}
            style={{ background: "hsl(220 15% 8%)", borderColor: "hsl(220 15% 16%)" }}
          />
        </ReactFlow>
      </div>

      {/* Attack Step Detail */}
      <Dialog open={!!selectedStep} onOpenChange={() => setSelectedStep(null)}>
        <DialogContent className="bg-card border-border max-w-md">
          {selectedStep && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-primary tracking-wider text-sm">
                  ATTACK STEP
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Technique</p>
                  <p className="text-sm text-foreground font-medium">{selectedStep.technique}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Severity</p>
                    <StatusBadge status={selectedStep.severity} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Path</p>
                    <p className="text-xs text-foreground">
                      {selectedStep.from} → {selectedStep.to}
                    </p>
                  </div>
                </div>
                {finding && (
                  <div className="p-3 rounded bg-muted/30 border border-border space-y-2">
                    <p className="text-xs text-muted-foreground font-display tracking-wider">LINKED FINDING</p>
                    <p className="text-sm text-foreground font-medium">{finding.title}</p>
                    <p className="text-xs text-muted-foreground">{finding.description}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-accent">{finding.cve}</span>
                      <span className="text-muted-foreground">{finding.mitre}</span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 flex-wrap">
        <span className="text-[10px] text-muted-foreground font-display tracking-wider">EDGE SEVERITY:</span>
        {Object.entries(sevColors).map(([sev, color]) => (
          <div key={sev} className="flex items-center gap-1.5">
            <div className="w-5 h-0.5 rounded" style={{ backgroundColor: color }} />
            <span className="text-[9px] text-muted-foreground uppercase">{sev}</span>
          </div>
        ))}
        <span className="text-[9px] text-muted-foreground ml-2 italic">Click edges for details</span>
      </div>
    </>
  );
}

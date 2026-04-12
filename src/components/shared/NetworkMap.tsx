import { useCallback, useMemo, useState } from "react";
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
import type { Target, Agent } from "@/lib/mock-data";
import { useAgentsQuery, useTargetsQuery } from "@/hooks/use-engagement-api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/shared/StatusBadge";

const nodeStyle = {
  background: "hsl(220 15% 8%)",
  border: "1px solid hsl(220 15% 16%)",
  borderRadius: "8px",
  padding: "8px 12px",
  fontSize: "10px",
  fontFamily: "'Playfair Display', serif",
  color: "hsl(220 10% 85%)",
  minWidth: 120,
  cursor: "pointer",
};

function getRiskColor(risk: number) {
  if (risk > 80) return "hsl(0 72% 51%)";
  if (risk > 60) return "hsl(38 90% 50%)";
  return "hsl(160 60% 42%)";
}

export function NetworkMap() {
  const { data: targets = [], isPending, error } = useTargetsQuery();
  const { data: agents = [] } = useAgentsQuery();
  const [selectedTarget, setSelectedTarget] = useState<Target | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  const { nodes, edges } = useMemo(() => {
    const inScope = targets.filter((t) => t.status === "in-scope");

    const centerNode: Node = {
      id: "command",
      position: { x: 250, y: 20 },
      data: {
        label: (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 14, color: "hsl(0 72% 51%)" }}>⚡</div>
            <div style={{ color: "hsl(0 72% 51%)", fontWeight: 700 }}>C2 SERVER</div>
          </div>
        ),
      },
      style: { ...nodeStyle, borderColor: "hsl(0 72% 51% / 0.5)", cursor: "default" },
      sourcePosition: Position.Bottom,
    };

    const targetNodes: Node[] = inScope.map((t, i) => ({
      id: t.id,
      position: { x: i * 170, y: 160 },
      data: {
        label: (
          <div>
            <div style={{ color: getRiskColor(t.risk), fontWeight: 600, marginBottom: 2 }}>
              {t.hostname}
            </div>
            <div style={{ color: "hsl(220 10% 50%)", fontSize: 9 }}>{t.ip}</div>
            <div style={{ color: "hsl(220 10% 50%)", fontSize: 9 }}>{t.os}</div>
            <div style={{ marginTop: 4, fontSize: 9, color: getRiskColor(t.risk), fontWeight: 700 }}>
              RISK: {t.risk}
            </div>
          </div>
        ),
      },
      style: { ...nodeStyle, borderColor: getRiskColor(t.risk) + "80" },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    }));

    const agentNodes: Node[] = [];
    const agentEdges: Edge[] = [];
    let agentIdx = 0;

    inScope.forEach((t) => {
      t.assignedAgents.forEach((aId) => {
        const agent = agents.find((a) => a.id === aId);
        if (!agent) return;
        const nodeId = `${t.id}-${aId}`;
        agentNodes.push({
          id: nodeId,
          position: { x: agentIdx * 140, y: 320 },
          data: {
            label: (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14 }}>{agent.avatar}</div>
                <div style={{ color: "hsl(200 60% 50%)", fontWeight: 600 }}>{agent.codename}</div>
                <div style={{ color: "hsl(220 10% 50%)", fontSize: 9 }}>{agent.role}</div>
              </div>
            ),
          },
          style: { ...nodeStyle, borderColor: "hsl(200 60% 50% / 0.3)" },
          targetPosition: Position.Top,
        });
        agentEdges.push({
          id: `e-${nodeId}`,
          source: t.id,
          target: nodeId,
          style: { stroke: "hsl(200 60% 50% / 0.4)", strokeWidth: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "hsl(200 60% 50% / 0.6)" },
          animated: agent.status !== "idle",
        });
        agentIdx++;
      });
    });

    const c2Edges: Edge[] = inScope.map((t) => ({
      id: `e-c2-${t.id}`,
      source: "command",
      target: t.id,
      style: { stroke: "hsl(0 72% 51% / 0.3)", strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "hsl(0 72% 51% / 0.5)" },
      animated: true,
    }));

    return {
      nodes: [centerNode, ...targetNodes, ...agentNodes],
      edges: [...c2Edges, ...agentEdges],
    };
  }, [targets, agents]);

  const onNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    const target = targets.find((t) => t.id === node.id);
    if (target) {
      setSelectedTarget(target);
      setSelectedAgent(null);
      return;
    }
    // Check agent nodes (format: targetId-agentId)
    const parts = node.id.split("-");
    if (parts.length === 2) {
      const agent = agents.find((a) => a.id === parts[1]);
      if (agent) {
        setSelectedAgent(agent);
        setSelectedTarget(null);
      }
    }
  }, [targets, agents]);

  const assignedAgents = selectedTarget
    ? agents.filter((a) => selectedTarget.assignedAgents.includes(a.id))
    : [];

  if (isPending) {
    return (
      <div className="h-[350px] w-full rounded-lg border border-border flex items-center justify-center">
        <p className="text-xs text-muted-foreground font-mono">Loading topology…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[350px] w-full rounded-lg border border-border flex items-center justify-center">
        <p className="text-xs text-primary">{(error as Error).message}</p>
      </div>
    );
  }

  return (
    <>
      <div className="h-[350px] w-full rounded-lg overflow-hidden border border-border">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          proOptions={{ hideAttribution: true }}
          nodesDraggable={true}
          nodesConnectable={false}
          zoomOnScroll={false}
          panOnDrag={true}
          minZoom={0.5}
          maxZoom={1.5}
          onNodeClick={onNodeClick}
        >
          <Background color="hsl(220 15% 16% / 0.3)" gap={20} />
          <Controls
            showInteractive={false}
            style={{ background: "hsl(220 15% 8%)", borderColor: "hsl(220 15% 16%)" }}
          />
        </ReactFlow>
      </div>

      {/* Target Detail Dialog */}
      <Dialog open={!!selectedTarget} onOpenChange={() => setSelectedTarget(null)}>
        <DialogContent className="bg-card border-border max-w-md">
          {selectedTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-primary tracking-wider">
                  {selectedTarget.hostname}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">IP Address</p>
                    <p className="text-foreground">{selectedTarget.ip}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">OS</p>
                    <p className="text-foreground">{selectedTarget.os}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Phase</p>
                    <StatusBadge status={selectedTarget.phase} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Risk Score</p>
                    <p className="text-foreground font-bold" style={{ color: getRiskColor(selectedTarget.risk) }}>
                      {selectedTarget.risk}/100
                    </p>
                  </div>
                </div>

                {/* Ports */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-display tracking-wider">OPEN PORTS</p>
                  <div className="space-y-1">
                    {selectedTarget.ports.map((p) => (
                      <div key={p.port} className="flex items-center justify-between rounded bg-muted/30 px-3 py-1.5 text-xs">
                        <span className="text-accent font-medium">{p.port}</span>
                        <span className="text-foreground">{p.service}</span>
                        <span className="text-neon-green text-[10px]">{p.state.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-display tracking-wider">TAGS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTarget.tags.map((tag) => (
                      <span key={tag} className="px-2 py-0.5 rounded bg-muted text-xs text-muted-foreground border border-border">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Assigned Agents */}
                {assignedAgents.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-display tracking-wider">ASSIGNED AGENTS</p>
                    <div className="space-y-1.5">
                      {assignedAgents.map((a) => (
                        <div key={a.id} className="flex items-center justify-between rounded bg-muted/30 px-3 py-1.5">
                          <div className="flex items-center gap-2">
                            <span>{a.avatar}</span>
                            <span className="text-xs text-foreground font-display">{a.codename}</span>
                          </div>
                          <StatusBadge status={a.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Agent Detail Dialog */}
      <Dialog open={!!selectedAgent} onOpenChange={() => setSelectedAgent(null)}>
        <DialogContent className="bg-card border-border max-w-sm">
          {selectedAgent && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-accent tracking-wider flex items-center gap-2">
                  <span className="text-xl">{selectedAgent.avatar}</span>
                  {selectedAgent.codename}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Role</p>
                    <p className="text-foreground">{selectedAgent.role}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <StatusBadge status={selectedAgent.status} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Success Rate</p>
                    <p className="text-neon-green font-bold">{selectedAgent.performance.successRate}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Detection Rate</p>
                    <p className="text-neon-amber font-bold">{selectedAgent.performance.detectionRate}%</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 font-display tracking-wider">TOOLS</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAgent.tools.map((tool) => (
                      <span key={tool} className="px-2 py-0.5 rounded bg-muted text-xs text-muted-foreground border border-border">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

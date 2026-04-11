import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { mockTargets, mockAgents } from "@/lib/mock-data";

const nodeStyle = {
  background: "hsl(0 0% 7%)",
  border: "1px solid hsl(180 20% 15%)",
  borderRadius: "8px",
  padding: "8px 12px",
  fontSize: "10px",
  fontFamily: "'Orbitron', monospace",
  color: "hsl(180 100% 92%)",
  minWidth: 120,
};

function getRiskColor(risk: number) {
  if (risk > 80) return "hsl(350 100% 50%)";
  if (risk > 60) return "hsl(38 100% 50%)";
  return "hsl(160 100% 40%)";
}

export function NetworkMap() {
  const { nodes, edges } = useMemo(() => {
    const inScope = mockTargets.filter((t) => t.status === "in-scope");

    // Center command node
    const centerNode: Node = {
      id: "command",
      position: { x: 250, y: 20 },
      data: {
        label: (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 14, color: "hsl(350 100% 50%)" }}>⚡</div>
            <div style={{ color: "hsl(350 100% 50%)", fontWeight: 700 }}>C2 SERVER</div>
          </div>
        ),
      },
      style: { ...nodeStyle, borderColor: "hsl(350 100% 50% / 0.5)" },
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
            <div style={{ color: "hsl(180 20% 55%)", fontSize: 9 }}>{t.ip}</div>
            <div style={{ color: "hsl(180 20% 55%)", fontSize: 9 }}>{t.os}</div>
            <div
              style={{
                marginTop: 4,
                fontSize: 9,
                color: getRiskColor(t.risk),
                fontWeight: 700,
              }}
            >
              RISK: {t.risk}
            </div>
          </div>
        ),
      },
      style: { ...nodeStyle, borderColor: getRiskColor(t.risk) + "80" },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
    }));

    // Agent nodes connected to their targets
    const agentNodes: Node[] = [];
    const agentEdges: Edge[] = [];
    let agentIdx = 0;

    inScope.forEach((t) => {
      t.assignedAgents.forEach((aId) => {
        const agent = mockAgents.find((a) => a.id === aId);
        if (!agent) return;
        const nodeId = `${t.id}-${aId}`;
        agentNodes.push({
          id: nodeId,
          position: { x: agentIdx * 140, y: 320 },
          data: {
            label: (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14 }}>{agent.avatar}</div>
                <div style={{ color: "hsl(180 100% 46%)", fontWeight: 600 }}>
                  {agent.codename}
                </div>
                <div style={{ color: "hsl(180 20% 55%)", fontSize: 9 }}>{agent.role}</div>
              </div>
            ),
          },
          style: { ...nodeStyle, borderColor: "hsl(180 100% 46% / 0.3)" },
          targetPosition: Position.Top,
        });
        agentEdges.push({
          id: `e-${nodeId}`,
          source: t.id,
          target: nodeId,
          style: { stroke: "hsl(180 100% 46% / 0.4)", strokeWidth: 1 },
          markerEnd: { type: MarkerType.ArrowClosed, color: "hsl(180 100% 46% / 0.6)" },
          animated: agent.status !== "idle",
        });
        agentIdx++;
      });
    });

    const c2Edges: Edge[] = inScope.map((t) => ({
      id: `e-c2-${t.id}`,
      source: "command",
      target: t.id,
      style: { stroke: "hsl(350 100% 50% / 0.3)", strokeWidth: 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color: "hsl(350 100% 50% / 0.5)" },
      animated: true,
    }));

    return {
      nodes: [centerNode, ...targetNodes, ...agentNodes],
      edges: [...c2Edges, ...agentEdges],
    };
  }, []);

  return (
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
      >
        <Background color="hsl(180 20% 15% / 0.3)" gap={20} />
        <Controls
          showInteractive={false}
          style={{ background: "hsl(0 0% 7%)", borderColor: "hsl(180 20% 15%)" }}
        />
      </ReactFlow>
    </div>
  );
}

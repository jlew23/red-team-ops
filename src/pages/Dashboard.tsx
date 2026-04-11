import { CyberCard } from "@/components/shared/CyberCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { NetworkMap } from "@/components/shared/NetworkMap";
import { MitreHeatMap } from "@/components/shared/MitreHeatMap";
import { AttackPathGraph } from "@/components/shared/AttackPathGraph";
import { mockAgents, mockTargets, mockFindings, mockTimeline } from "@/lib/mock-data";
import { Bot, Target, AlertTriangle, Shield, TrendingUp, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

const riskData = mockTargets
  .filter((t) => t.status === "in-scope")
  .map((t) => ({ name: t.hostname, risk: t.risk }));

const severityTypeMap = {
  info: "text-neon-cyan",
  success: "text-neon-green",
  warning: "text-neon-amber",
  error: "text-primary",
};

export default function Dashboard() {
  const activeAgents = mockAgents.filter((a) => a.status !== "idle").length;
  const totalFindings = mockFindings.length;
  const criticalFindings = mockFindings.filter((f) => f.severity === "critical").length;
  const avgRisk = Math.round(
    mockTargets.filter((t) => t.status === "in-scope").reduce((a, t) => a + t.risk, 0) /
      mockTargets.filter((t) => t.status === "in-scope").length
  );

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          COMMAND CENTER
        </h1>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span className="font-mono">ENGAGEMENT: 04:32:15</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <CyberCard glowColor="cyan">
          <div className="flex items-center gap-3">
            <Bot className="h-8 w-8 text-accent" />
            <div>
              <p className="text-2xl font-display text-accent">{activeAgents}</p>
              <p className="text-xs text-muted-foreground">ACTIVE AGENTS</p>
            </div>
          </div>
        </CyberCard>
        <CyberCard glowColor="red">
          <div className="flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-display text-primary">
                {mockTargets.filter((t) => t.status === "in-scope").length}
              </p>
              <p className="text-xs text-muted-foreground">TARGETS IN SCOPE</p>
            </div>
          </div>
        </CyberCard>
        <CyberCard>
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-8 w-8 text-neon-amber" />
            <div>
              <p className="text-2xl font-display text-neon-amber">{totalFindings}</p>
              <p className="text-xs text-muted-foreground">
                FINDINGS ({criticalFindings} CRIT)
              </p>
            </div>
          </div>
        </CyberCard>
        <CyberCard glowColor="green">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-neon-green" />
            <div>
              <p className="text-2xl font-display text-neon-green">{avgRisk}</p>
              <p className="text-xs text-muted-foreground">AVG RISK SCORE</p>
            </div>
          </div>
        </CyberCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent Status */}
        <CyberCard className="lg:col-span-1">
          <h2 className="text-sm font-display text-accent mb-4 tracking-wider">AGENT STATUS</h2>
          <div className="space-y-3">
            {mockAgents.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between p-2 rounded bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{agent.avatar}</span>
                  <div>
                    <p className="text-xs font-display text-foreground">{agent.codename}</p>
                    <p className="text-xs text-muted-foreground">{agent.role}</p>
                  </div>
                </div>
                <StatusBadge status={agent.status} />
              </div>
            ))}
          </div>
        </CyberCard>

        {/* Risk Chart */}
        <CyberCard className="lg:col-span-1">
          <h2 className="text-sm font-display text-accent mb-4 tracking-wider">RISK SCORING</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={riskData}>
              <XAxis dataKey="name" tick={{ fill: "hsl(180 20% 55%)", fontSize: 10 }} />
              <YAxis tick={{ fill: "hsl(180 20% 55%)", fontSize: 10 }} domain={[0, 100]} />
              <Bar dataKey="risk" radius={[4, 4, 0, 0]}>
                {riskData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={
                      entry.risk > 80
                        ? "hsl(350 100% 50%)"
                        : entry.risk > 60
                        ? "hsl(38 100% 50%)"
                        : "hsl(160 100% 40%)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CyberCard>

        {/* Recent Findings */}
        <CyberCard className="lg:col-span-1">
          <h2 className="text-sm font-display text-accent mb-4 tracking-wider">RECENT FINDINGS</h2>
          <div className="space-y-2">
            {mockFindings.slice(0, 4).map((finding) => (
              <div key={finding.id} className="p-2 rounded bg-muted/30 border border-border">
                <div className="flex items-center justify-between mb-1">
                  <StatusBadge status={finding.severity} />
                  <span className="text-xs text-muted-foreground">{finding.agent}</span>
                </div>
                <p className="text-xs text-foreground">{finding.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{finding.cve} · {finding.target}</p>
              </div>
            ))}
          </div>
        </CyberCard>
      </div>

      {/* Network Topology */}
      <CyberCard>
        <h2 className="text-sm font-display text-accent mb-4 tracking-wider">NETWORK TOPOLOGY</h2>
        <NetworkMap />
      </CyberCard>

      {/* Attack Path Graph */}
      <CyberCard>
        <h2 className="text-sm font-display text-accent mb-4 tracking-wider">ATTACK PATH GRAPH</h2>
        <AttackPathGraph />
      </CyberCard>
      {/* MITRE ATT&CK Heat Map */}
      <CyberCard>
        <h2 className="text-sm font-display text-accent mb-4 tracking-wider">MITRE ATT&CK COVERAGE</h2>
        <MitreHeatMap />
      </CyberCard>
      {/* Activity Timeline */}
      <CyberCard>
        <h2 className="text-sm font-display text-accent mb-4 tracking-wider">ACTIVITY TIMELINE</h2>
        <div className="space-y-1 max-h-64 overflow-auto font-mono text-xs">
          {mockTimeline.map((event) => (
            <div key={event.id} className="flex gap-3 py-1 border-b border-border/30">
              <span className="text-muted-foreground w-16 shrink-0">{event.timestamp}</span>
              <span className={`w-16 shrink-0 font-display ${severityTypeMap[event.type]}`}>
                {event.agent}
              </span>
              <span className="text-foreground">{event.action}</span>
              <span className="text-muted-foreground ml-auto shrink-0">{event.target}</span>
            </div>
          ))}
        </div>
      </CyberCard>
    </div>
  );
}

import { useEffect, useState } from "react";
import { CyberCard } from "@/components/shared/CyberCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useAgentsQuery, useTimelineQuery } from "@/hooks/use-engagement-api";
export default function AgentTracker() {
  const { data: agents = [], isPending: agentsLoading, error: agentsErr } = useAgentsQuery();
  const { data: timeline = [], isPending: timelineLoading, error: timelineErr } =
    useTimelineQuery();
  const [selectedAgent, setSelectedAgent] = useState<string>("");

  useEffect(() => {
    if (!agents.length) return;
    setSelectedAgent((prev) => {
      if (prev && agents.some((a) => a.id === prev)) return prev;
      return agents[0].id;
    });
  }, [agents]);

  const agent = agents.find((a) => a.id === selectedAgent);
  const agentEvents = agent
    ? timeline.filter((e) => e.agent === agent.codename)
    : [];

  if (agentsLoading || timelineLoading) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT TRACKER
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground font-mono">Loading tracker…</p>
        </CyberCard>
      </div>
    );
  }

  if (agentsErr || timelineErr) {
    const err = agentsErr || timelineErr;
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT TRACKER
        </h1>
        <CyberCard>
          <p className="text-sm text-primary">{(err as Error).message}</p>
        </CyberCard>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT TRACKER
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground">No agents available.</p>
        </CyberCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
        AGENT TRACKER
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Agent selector */}
        <div className="space-y-2">
          {agents.map((a) => (
            <button
              key={a.id}
              onClick={() => setSelectedAgent(a.id)}
              className={`w-full p-3 rounded border text-left transition-all ${
                selectedAgent === a.id
                  ? "border-primary bg-primary/5 glow-red"
                  : "border-border bg-card hover:border-accent/50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{a.avatar}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-display text-foreground">{a.codename}</p>
                  <p className="text-xs text-muted-foreground">{a.role}</p>
                </div>
                <div className={`h-2 w-2 rounded-full ${
                  a.status === "idle" ? "bg-muted-foreground" : "bg-neon-green animate-pulse-glow"
                }`} />
              </div>
            </button>
          ))}
        </div>

        {/* Agent detail */}
        <div className="lg:col-span-3 space-y-4">
          <CyberCard>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 rounded-full border-2 border-primary bg-primary/5 flex items-center justify-center text-3xl">
                  {agent.avatar}
                </div>
                <div>
                  <h2 className="text-lg font-display text-foreground">{agent.codename}</h2>
                  <p className="text-sm text-muted-foreground">{agent.name} · {agent.role}</p>
                </div>
              </div>
              <StatusBadge status={agent.status} />
            </div>
          </CyberCard>

          <div className="grid grid-cols-4 gap-4">
            {[
              { label: "Success Rate", value: `${agent.performance.successRate}%`, color: "text-neon-green" },
              { label: "Speed", value: `${agent.performance.speed}`, color: "text-neon-cyan" },
              { label: "Detection", value: `${agent.performance.detectionRate}%`, color: "text-neon-amber" },
              { label: "Engagements", value: `${agent.performance.engagements}`, color: "text-foreground" },
            ].map((stat) => (
              <CyberCard key={stat.label}>
                <p className={`text-xl font-display ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CyberCard>
            ))}
          </div>

          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4 tracking-wider">ACTIVITY LOG</h3>
            <div className="space-y-1 font-mono text-xs max-h-80 overflow-auto">
              {agentEvents.length > 0 ? (
                agentEvents.map((event) => (
                  <div key={event.id} className="flex gap-3 py-1.5 border-b border-border/30">
                    <span className="text-muted-foreground w-16">{event.timestamp}</span>
                    <span className={`flex-1 ${
                      event.type === "success" ? "text-neon-green" :
                      event.type === "warning" ? "text-neon-amber" :
                      event.type === "error" ? "text-primary" : "text-foreground"
                    }`}>
                      {event.action}
                    </span>
                    <span className="text-muted-foreground">{event.target}</span>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground py-4 text-center">No recent activity</p>
              )}
            </div>
          </CyberCard>

          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4 tracking-wider">TOOLS</h3>
            <div className="flex flex-wrap gap-2">
              {agent.tools.map((tool) => (
                <span key={tool} className="px-2 py-1 text-xs rounded bg-muted border border-border text-foreground">
                  {tool}
                </span>
              ))}
            </div>
          </CyberCard>
        </div>
      </div>
    </div>
  );
}

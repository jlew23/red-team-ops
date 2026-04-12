import { CyberCard } from "@/components/shared/CyberCard";
import { RadarChart } from "@/components/shared/RadarChart";
import { useAgentsQuery } from "@/hooks/use-engagement-api";
import { Trophy } from "lucide-react";

export default function Profiles() {
  const { data: agents = [], isPending, error } = useAgentsQuery();
  const sorted = [...agents].sort(
    (a, b) => b.performance.successRate - a.performance.successRate
  );

  if (isPending) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT PROFILES & LEADERBOARD
        </h1>
        <CyberCard>
          <p className="text-sm text-muted-foreground font-mono">Loading agents…</p>
        </CyberCard>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT PROFILES & LEADERBOARD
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
        AGENT PROFILES & LEADERBOARD
      </h1>

      {/* Leaderboard */}
      <CyberCard>
        <h2 className="text-sm font-display text-accent mb-4 tracking-wider">
          <Trophy className="inline h-4 w-4 mr-1" /> LEADERBOARD
        </h2>
        <div className="space-y-2">
          {sorted.map((agent, i) => (
            <div
              key={agent.id}
              className={`flex items-center gap-4 p-3 rounded border ${
                i === 0 ? "border-neon-amber bg-neon-amber/5" : "border-border bg-muted/30"
              }`}
            >
              <span className={`text-lg font-display w-8 text-center ${
                i === 0 ? "text-neon-amber" : i === 1 ? "text-muted-foreground" : "text-muted-foreground"
              }`}>
                #{i + 1}
              </span>
              <span className="text-2xl">{agent.avatar}</span>
              <div className="flex-1">
                <p className="text-sm font-display text-foreground">{agent.codename}</p>
                <p className="text-xs text-muted-foreground">{agent.name} · {agent.role}</p>
              </div>
              <div className="flex gap-6 text-xs">
                <div className="text-center">
                  <p className="text-neon-green font-display">{agent.performance.successRate}%</p>
                  <p className="text-muted-foreground">Success</p>
                </div>
                <div className="text-center">
                  <p className="text-neon-cyan font-display">{agent.performance.speed}</p>
                  <p className="text-muted-foreground">Speed</p>
                </div>
                <div className="text-center">
                  <p className="text-neon-amber font-display">{agent.performance.detectionRate}%</p>
                  <p className="text-muted-foreground">Detection</p>
                </div>
                <div className="text-center">
                  <p className="text-foreground font-display">{agent.performance.engagements}</p>
                  <p className="text-muted-foreground">Ops</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CyberCard>

      {/* Profiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {agents.map((agent) => (
          <CyberCard key={agent.id}>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-14 w-14 rounded-full border-2 border-primary bg-primary/5 flex items-center justify-center text-2xl">
                {agent.avatar}
              </div>
              <div>
                <p className="text-sm font-display text-foreground">{agent.codename}</p>
                <p className="text-xs text-muted-foreground">{agent.name} · {agent.role}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {agent.behavior.style} · Aggr: {agent.behavior.aggressiveness}/5
                </p>
              </div>
            </div>
            <RadarChart skills={agent.skills} />
            <div className="mt-2 flex flex-wrap gap-1">
              {agent.tools.map((tool) => (
                <span key={tool} className="px-1.5 py-0.5 text-xs rounded bg-muted border border-border text-accent">
                  {tool}
                </span>
              ))}
            </div>
          </CyberCard>
        ))}
      </div>
    </div>
  );
}

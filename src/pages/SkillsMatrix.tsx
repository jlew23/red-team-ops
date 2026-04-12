import { CyberCard } from "@/components/shared/CyberCard";
import { RadarChart } from "@/components/shared/RadarChart";
import { useAgentsQuery } from "@/hooks/use-engagement-api";
import { StatusBadge } from "@/components/shared/StatusBadge";

const roleColors: Record<string, string> = {
  Recon: "#00e5ff",
  Exploitation: "#ff0033",
  PrivEsc: "#ffaa00",
  Persistence: "#b84dff",
  Reporting: "#00cc7a",
};

export default function SkillsMatrix() {
  const { data: agents = [], isPending, error } = useAgentsQuery();

  if (isPending) {
    return (
      <div className="space-y-6 animate-slide-up">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          SKILLS MATRIX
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
          SKILLS MATRIX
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
        SKILLS MATRIX
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <CyberCard key={agent.id}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{agent.avatar}</span>
                <div>
                  <p className="text-sm font-display text-foreground">{agent.codename}</p>
                  <p className="text-xs text-muted-foreground">{agent.name}</p>
                </div>
              </div>
              <StatusBadge status={agent.role.toLowerCase()} />
            </div>
            <RadarChart skills={agent.skills} color={roleColors[agent.role]} />
            <div className="mt-4 grid grid-cols-2 gap-2">
              {Object.entries(agent.skills).map(([skill, level]) => (
                <div key={skill} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground capitalize">
                    {skill.replace(/([A-Z])/g, " $1").trim().slice(0, 12)}
                  </span>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 w-3 rounded-sm ${
                          i < level ? "bg-accent" : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CyberCard>
        ))}
      </div>
    </div>
  );
}

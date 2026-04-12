import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPost } from "@/lib/api";
import type { Agent } from "@/lib/mock-data";
import { CyberCard } from "@/components/shared/CyberCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, Upload, Bot } from "lucide-react";
import { toast } from "sonner";

const roles = ["Recon", "Exploitation", "PrivEsc", "Persistence", "Reporting"] as const;
const availableTools = [
  "nmap", "masscan", "amass", "subfinder", "nuclei", "metasploit",
  "burpsuite", "sqlmap", "gobuster", "nikto", "hydra", "john",
  "linpeas", "winpeas", "bloodhound", "mimikatz", "rubeus",
  "empire", "cobalt-strike", "sliver", "chisel", "ligolo",
];
const skillCategories = [
  "reconnaissance", "exploitation", "privilegeEscalation",
  "lateralMovement", "persistence", "reporting",
];
const avatars = ["👻", "🐍", "🦅", "📝", "🕷️", "💀", "🤖", "🦊", "🐺", "🦇", "⚡", "🔥"];

export default function AgentBuilder() {
  const queryClient = useQueryClient();
  const saveAgent = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      apiPost<Agent>("/api/agents", body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      toast.success("Agent saved", {
        description: "The agent is available across the engagement views.",
      });
    },
    onError: (e: Error) => {
      toast.error("Save failed", { description: e.message });
    },
  });

  const [name, setName] = useState("");
  const [codename, setCodename] = useState("");
  const [role, setRole] = useState<typeof roles[number]>("Recon");
  const [avatar, setAvatar] = useState("💀");
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [skills, setSkills] = useState<Record<string, number>>(
    Object.fromEntries(skillCategories.map((s) => [s, 0]))
  );
  const [style, setStyle] = useState<"stealthy" | "noisy">("stealthy");
  const [autonomy, setAutonomy] = useState(true);
  const [aggressiveness, setAggressiveness] = useState([3]);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are an autonomous penetration testing agent. Follow the rules of engagement strictly."
  );
  const [constraints, setConstraints] = useState("Do not scan out-of-scope targets\nRate limit: 100 req/s");

  const toggleTool = (tool: string) => {
    setSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleSave = () => {
    const body = {
      name: name.trim() || "Unnamed Agent",
      codename: (codename.trim() || "UNKNOWN").toUpperCase(),
      role,
      avatar,
      skills: {
        reconnaissance: skills.reconnaissance ?? 0,
        exploitation: skills.exploitation ?? 0,
        privilegeEscalation: skills.privilegeEscalation ?? 0,
        lateralMovement: skills.lateralMovement ?? 0,
        persistence: skills.persistence ?? 0,
        reporting: skills.reporting ?? 0,
      },
      tools: selectedTools,
      behavior: {
        style,
        autonomy,
        aggressiveness: aggressiveness[0],
      },
      systemPrompt,
      constraints: constraints
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };
    saveAgent.mutate(body);
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
          AGENT BUILDER
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs border-border">
            <Upload className="h-3 w-3 mr-1" /> Load Template
          </Button>
          <Button
            size="sm"
            className="text-xs"
            onClick={handleSave}
            disabled={saveAgent.isPending}
          >
            <Save className="h-3 w-3 mr-1" />{" "}
            {saveAgent.isPending ? "Saving…" : "Save Agent"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="identity" className="space-y-4">
        <TabsList className="bg-muted border border-border">
          <TabsTrigger value="identity" className="text-xs font-display">Identity</TabsTrigger>
          <TabsTrigger value="skills" className="text-xs font-display">Skills & Tools</TabsTrigger>
          <TabsTrigger value="behavior" className="text-xs font-display">Behavior</TabsTrigger>
          <TabsTrigger value="prompt" className="text-xs font-display">Prompt Engineering</TabsTrigger>
        </TabsList>

        <TabsContent value="identity" className="space-y-4">
          <CyberCard>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label className="text-xs text-muted-foreground font-display">AGENT NAME</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Shadow Scanner" className="bg-muted border-border mt-1" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground font-display">CODENAME</Label>
                  <Input value={codename} onChange={(e) => setCodename(e.target.value.toUpperCase())} placeholder="WRAITH" className="bg-muted border-border mt-1 font-display" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground font-display">ROLE</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {roles.map((r) => (
                      <Button
                        key={r}
                        variant={role === r ? "default" : "outline"}
                        size="sm"
                        className="text-xs"
                        onClick={() => setRole(r)}
                      >
                        {r}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground font-display">AVATAR</Label>
                <div className="grid grid-cols-6 gap-2 mt-2">
                  {avatars.map((a) => (
                    <button
                      key={a}
                      onClick={() => setAvatar(a)}
                      className={`h-12 w-12 rounded border text-2xl flex items-center justify-center transition-all ${
                        avatar === a
                          ? "border-primary bg-primary/10 glow-red"
                          : "border-border bg-muted hover:border-accent"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-center">
                  <div className="h-24 w-24 rounded-full border-2 border-primary bg-primary/5 flex items-center justify-center text-5xl glow-red">
                    {avatar}
                  </div>
                </div>
              </div>
            </div>
          </CyberCard>
        </TabsContent>

        <TabsContent value="skills" className="space-y-4">
          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4">SKILL LEVELS</h3>
            <div className="space-y-4">
              {skillCategories.map((skill) => (
                <div key={skill} className="flex items-center gap-4">
                  <span className="text-xs text-muted-foreground w-40 capitalize">
                    {skill.replace(/([A-Z])/g, " $1")}
                  </span>
                  <Slider
                    value={[skills[skill]]}
                    onValueChange={([v]) => setSkills((prev) => ({ ...prev, [skill]: v }))}
                    max={5}
                    step={1}
                    className="flex-1"
                  />
                  <span className="text-xs font-display text-accent w-6 text-right">
                    {skills[skill]}
                  </span>
                </div>
              ))}
            </div>
          </CyberCard>
          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4">TOOLING</h3>
            <div className="flex flex-wrap gap-2">
              {availableTools.map((tool) => (
                <Badge
                  key={tool}
                  variant={selectedTools.includes(tool) ? "default" : "outline"}
                  className="cursor-pointer text-xs"
                  onClick={() => toggleTool(tool)}
                >
                  {tool}
                </Badge>
              ))}
            </div>
          </CyberCard>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-4">
          <CyberCard>
            <div className="space-y-6">
              <div>
                <Label className="text-xs text-muted-foreground font-display">OPERATING STYLE</Label>
                <div className="flex gap-3 mt-2">
                  <Button
                    variant={style === "stealthy" ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => setStyle("stealthy")}
                  >
                    🥷 Stealthy
                  </Button>
                  <Button
                    variant={style === "noisy" ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => setStyle("noisy")}
                  >
                    💥 Noisy
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-xs text-muted-foreground font-display">AUTONOMOUS MODE</Label>
                  <p className="text-xs text-muted-foreground mt-0.5">Agent operates without human approval</p>
                </div>
                <Switch checked={autonomy} onCheckedChange={setAutonomy} />
              </div>
              <div>
                <Label className="text-xs text-muted-foreground font-display">AGGRESSIVENESS: {aggressiveness[0]}/5</Label>
                <Slider value={aggressiveness} onValueChange={setAggressiveness} max={5} min={1} step={1} className="mt-2" />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Passive</span>
                  <span>Aggressive</span>
                </div>
              </div>
            </div>
          </CyberCard>
        </TabsContent>

        <TabsContent value="prompt" className="space-y-4">
          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4">SYSTEM PROMPT</h3>
            <Textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="bg-muted border-border font-mono text-xs min-h-[200px]"
              placeholder="Define the agent's core behavior and instructions..."
            />
          </CyberCard>
          <CyberCard>
            <h3 className="text-sm font-display text-accent mb-4">CONSTRAINTS (Rules of Engagement)</h3>
            <Textarea
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              className="bg-muted border-border font-mono text-xs min-h-[120px]"
              placeholder="One constraint per line..."
            />
          </CyberCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

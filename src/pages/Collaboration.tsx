import { useState } from "react";
import { CyberCard } from "@/components/shared/CyberCard";
import { mockAgents } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, Plus } from "lucide-react";

interface Task {
  id: string;
  title: string;
  assignedTo: string;
  status: "pending" | "in-progress" | "done";
}

interface Note {
  id: string;
  agent: string;
  content: string;
  timestamp: string;
}

const initialTasks: Task[] = [
  { id: "t1", title: "Full port scan on blue.htb", assignedTo: "a1", status: "done" },
  { id: "t2", title: "Exploit MS17-010 on 10.10.10.40", assignedTo: "a2", status: "in-progress" },
  { id: "t3", title: "Enumerate web app on shocker.htb", assignedTo: "a1", status: "pending" },
  { id: "t4", title: "Run LinPEAS on lame.htb", assignedTo: "a3", status: "done" },
  { id: "t5", title: "Generate interim report", assignedTo: "a4", status: "pending" },
];

const initialNotes: Note[] = [
  { id: "n1", agent: "WRAITH", content: "Found SMB signing disabled on blue.htb - potential relay attack vector", timestamp: "14:15" },
  { id: "n2", agent: "VENOM", content: "MS17-010 exploit successful. SYSTEM shell obtained. Dumping hashes.", timestamp: "14:32" },
  { id: "n3", agent: "APEX", content: "SUID binary /usr/bin/nmap found on lame.htb - can escalate via interactive mode", timestamp: "14:25" },
];

export default function Collaboration() {
  const [tasks] = useState(initialTasks);
  const [notes] = useState(initialNotes);
  const [newNote, setNewNote] = useState("");

  return (
    <div className="space-y-6 animate-slide-up">
      <h1 className="text-xl font-display text-primary text-glow-red tracking-wider">
        COLLABORATION
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Board */}
        <CyberCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-display text-accent tracking-wider">TASK BOARD</h2>
            <Button size="sm" variant="outline" className="text-xs">
              <Plus className="h-3 w-3 mr-1" /> Add Task
            </Button>
          </div>
          <div className="space-y-2">
            {tasks.map((task) => {
              const agent = mockAgents.find((a) => a.id === task.assignedTo);
              return (
                <div key={task.id} className="flex items-center gap-3 p-2 rounded bg-muted/30 border border-border">
                  <div className={`h-2 w-2 rounded-full ${
                    task.status === "done" ? "bg-neon-green" :
                    task.status === "in-progress" ? "bg-neon-cyan animate-pulse-glow" : "bg-muted-foreground"
                  }`} />
                  <span className="text-xs text-foreground flex-1">{task.title}</span>
                  {agent && <span className="text-sm" title={agent.codename}>{agent.avatar}</span>}
                  <span className="text-xs text-muted-foreground capitalize">{task.status}</span>
                </div>
              );
            })}
          </div>
        </CyberCard>

        {/* Shared Notes */}
        <CyberCard>
          <h2 className="text-sm font-display text-accent mb-4 tracking-wider">SHARED NOTES</h2>
          <div className="space-y-3 mb-4 max-h-64 overflow-auto">
            {notes.map((note) => (
              <div key={note.id} className="p-2 rounded bg-muted/30 border border-border">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-display text-primary">{note.agent}</span>
                  <span className="text-xs text-muted-foreground">{note.timestamp}</span>
                </div>
                <p className="text-xs text-foreground">{note.content}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note..."
              className="bg-muted border-border text-xs"
            />
            <Button size="sm" className="shrink-0">
              <Send className="h-3 w-3" />
            </Button>
          </div>
        </CyberCard>

        {/* Delegation Map */}
        <CyberCard className="lg:col-span-2">
          <h2 className="text-sm font-display text-accent mb-4 tracking-wider">AGENT DELEGATION CHAIN</h2>
          <div className="flex items-center justify-center gap-2 py-8 overflow-x-auto">
            {mockAgents.slice(0, 4).map((agent, i) => (
              <div key={agent.id} className="flex items-center gap-2">
                <div className="text-center">
                  <div className="h-12 w-12 mx-auto rounded-full border-2 border-accent bg-accent/5 flex items-center justify-center text-xl">
                    {agent.avatar}
                  </div>
                  <p className="text-xs font-display text-foreground mt-1">{agent.codename}</p>
                  <p className="text-xs text-muted-foreground">{agent.role}</p>
                </div>
                {i < 3 && (
                  <div className="flex items-center gap-1 px-2">
                    <div className="h-px w-8 bg-accent" />
                    <span className="text-accent text-xs">→</span>
                    <div className="h-px w-8 bg-accent" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center">
            WRAITH feeds targets → VENOM exploits → APEX escalates → SCRIBE documents
          </p>
        </CyberCard>
      </div>
    </div>
  );
}

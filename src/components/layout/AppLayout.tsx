import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Skull, Wifi } from "lucide-react";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 flex items-center justify-between border-b border-border px-4 bg-card/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-primary" />
              <div className="h-4 w-px bg-border" />
              <span className="text-xs text-muted-foreground font-display tracking-widest">
                VIRTUAL RED TEAM COMMAND CENTER
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs">
                <Wifi className="h-3 w-3 text-neon-green" />
                <span className="text-neon-green">CONNECTED</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded border border-primary/30 bg-primary/5">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
                <span className="text-xs text-primary font-display">LIVE</span>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-6 scanline">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

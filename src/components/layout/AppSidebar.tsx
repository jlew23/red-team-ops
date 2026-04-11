import {
  LayoutDashboard,
  Bot,
  Grid3X3,
  Activity,
  Target,
  GitBranch,
  FileWarning,
  Users,
  MessageSquare,
  Skull,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const navItems = [
  { title: "Command Center", url: "/", icon: LayoutDashboard },
  { title: "Agent Builder", url: "/agents/builder", icon: Bot },
  { title: "Skills Matrix", url: "/agents/matrix", icon: Grid3X3 },
  { title: "Agent Tracker", url: "/agents/tracker", icon: Activity },
  { title: "Targets", url: "/targets", icon: Target },
  { title: "Pipeline", url: "/pipeline", icon: GitBranch },
  { title: "Findings", url: "/findings", icon: FileWarning },
  { title: "Profiles", url: "/profiles", icon: Users },
  { title: "Collaboration", url: "/collab", icon: MessageSquare },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="pt-4">
        {/* Logo */}
        <div className="px-4 pb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Skull className="h-6 w-6 text-primary shrink-0" />
            {!collapsed && (
              <span className="font-display text-sm text-primary text-glow-red tracking-wider">
                REDTEAM-01
              </span>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="hover:bg-muted/50 transition-colors"
                      activeClassName="bg-primary/10 text-primary border-l-2 border-primary"
                    >
                      <item.icon className="mr-2 h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <span className="text-xs tracking-wide">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Status indicator */}
        {!collapsed && (
          <div className="mt-auto p-4 border-t border-border">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-neon-green animate-pulse-glow" />
              <span className="text-xs text-muted-foreground">ENGAGEMENT ACTIVE</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-display">OP: ALPHA-7</p>
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

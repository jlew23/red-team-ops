import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import AgentBuilder from "./pages/AgentBuilder";
import SkillsMatrix from "./pages/SkillsMatrix";
import AgentTracker from "./pages/AgentTracker";
import Targets from "./pages/Targets";
import Pipeline from "./pages/Pipeline";
import Findings from "./pages/Findings";
import Profiles from "./pages/Profiles";
import Collaboration from "./pages/Collaboration";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agents/builder" element={<AgentBuilder />} />
            <Route path="/agents/matrix" element={<SkillsMatrix />} />
            <Route path="/agents/tracker" element={<AgentTracker />} />
            <Route path="/targets" element={<Targets />} />
            <Route path="/pipeline" element={<Pipeline />} />
            <Route path="/findings" element={<Findings />} />
            <Route path="/profiles" element={<Profiles />} />
            <Route path="/collab" element={<Collaboration />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

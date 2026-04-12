import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type {
  Agent,
  AttackStep,
  CollabNote,
  CollabTask,
  Finding,
  Target,
  TimelineEvent,
} from "@/lib/mock-data";

const stale = 60_000;

export function useAgentsQuery() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: () => apiGet<Agent[]>("/api/agents"),
    staleTime: stale,
  });
}

export function useTargetsQuery() {
  return useQuery({
    queryKey: ["targets"],
    queryFn: () => apiGet<Target[]>("/api/targets"),
    staleTime: stale,
  });
}

export function useFindingsQuery() {
  return useQuery({
    queryKey: ["findings"],
    queryFn: () => apiGet<Finding[]>("/api/findings"),
    staleTime: stale,
  });
}

export function useTimelineQuery() {
  return useQuery({
    queryKey: ["timeline"],
    queryFn: () => apiGet<TimelineEvent[]>("/api/timeline"),
    staleTime: stale,
  });
}

export function useAttackStepsQuery() {
  return useQuery({
    queryKey: ["attack-steps"],
    queryFn: () => apiGet<AttackStep[]>("/api/attack-steps"),
    staleTime: stale,
  });
}

export function useCollabTasksQuery() {
  return useQuery({
    queryKey: ["collab-tasks"],
    queryFn: () => apiGet<CollabTask[]>("/api/collaboration/tasks"),
    staleTime: stale,
  });
}

export function useCollabNotesQuery() {
  return useQuery({
    queryKey: ["collab-notes"],
    queryFn: () => apiGet<CollabNote[]>("/api/collaboration/notes"),
    staleTime: stale,
  });
}

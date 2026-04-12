"""In-memory engagement store (dev / demo)."""

from __future__ import annotations

import copy
from typing import Any, TypeVar

from pydantic import BaseModel

from app.schemas import (
    Agent,
    AgentCreate,
    AgentPerformance,
    AttackStep,
    CollabNote,
    CollabTask,
    Finding,
    Target,
    TimelineEvent,
)
from app.seed import (
    SEED_AGENTS,
    SEED_ATTACK_STEPS,
    SEED_FINDINGS,
    SEED_NOTES,
    SEED_TARGETS,
    SEED_TASKS,
    SEED_TIMELINE,
)

M = TypeVar("M", bound=BaseModel)


def _parse_list(raw: list[dict[str, Any]], model: type[M]) -> list[M]:
    return [model.model_validate(item) for item in raw]


class EngagementStore:
    def __init__(self) -> None:
        self._agents: list[Agent] = _parse_list(copy.deepcopy(SEED_AGENTS), Agent)
        self._targets: list[Target] = _parse_list(copy.deepcopy(SEED_TARGETS), Target)
        self._findings: list[Finding] = _parse_list(copy.deepcopy(SEED_FINDINGS), Finding)
        self._timeline: list[TimelineEvent] = _parse_list(
            copy.deepcopy(SEED_TIMELINE), TimelineEvent
        )
        self._attack_steps: list[AttackStep] = _parse_list(
            copy.deepcopy(SEED_ATTACK_STEPS), AttackStep
        )
        self._tasks: list[CollabTask] = _parse_list(copy.deepcopy(SEED_TASKS), CollabTask)
        self._notes: list[CollabNote] = _parse_list(copy.deepcopy(SEED_NOTES), CollabNote)

    def list_agents(self) -> list[Agent]:
        return list(self._agents)

    def add_agent(self, payload: AgentCreate) -> Agent:
        perf = payload.performance or AgentPerformance(
            success_rate=75,
            speed=70,
            detection_rate=10,
            engagements=0,
        )
        new_id = self._next_agent_id()
        agent = Agent(
            id=new_id,
            name=payload.name,
            codename=payload.codename,
            role=payload.role,
            status="idle",
            avatar=payload.avatar,
            skills=payload.skills,
            tools=payload.tools,
            behavior=payload.behavior,
            system_prompt=payload.system_prompt,
            constraints=payload.constraints,
            performance=perf,
        )
        self._agents.append(agent)
        return agent

    def _next_agent_id(self) -> str:
        nums: list[int] = []
        for a in self._agents:
            if a.id.startswith("a") and a.id[1:].isdigit():
                nums.append(int(a.id[1:]))
        n = max(nums, default=0) + 1
        return f"a{n}"

    def list_targets(self) -> list[Target]:
        return list(self._targets)

    def list_findings(self) -> list[Finding]:
        return list(self._findings)

    def list_timeline(self) -> list[TimelineEvent]:
        return list(self._timeline)

    def list_attack_steps(self) -> list[AttackStep]:
        return list(self._attack_steps)

    def list_tasks(self) -> list[CollabTask]:
        return list(self._tasks)

    def list_notes(self) -> list[CollabNote]:
        return list(self._notes)


store = EngagementStore()

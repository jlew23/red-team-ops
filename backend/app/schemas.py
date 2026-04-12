"""Pydantic models shared by API requests and responses."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )


class AgentSkills(CamelModel):
    reconnaissance: int
    exploitation: int
    privilege_escalation: int
    lateral_movement: int
    persistence: int
    reporting: int


class AgentBehavior(CamelModel):
    style: Literal["stealthy", "noisy"]
    autonomy: bool
    aggressiveness: int


class AgentPerformance(CamelModel):
    success_rate: int
    speed: int
    detection_rate: int
    engagements: int


class Agent(CamelModel):
    id: str
    name: str
    codename: str
    role: Literal["Recon", "Exploitation", "PrivEsc", "Persistence", "Reporting"]
    status: Literal["idle", "scanning", "exploiting", "escalating", "reporting"]
    avatar: str
    skills: AgentSkills
    tools: list[str]
    behavior: AgentBehavior
    system_prompt: str
    constraints: list[str]
    performance: AgentPerformance


class AgentCreate(CamelModel):
    name: str
    codename: str
    role: Literal["Recon", "Exploitation", "PrivEsc", "Persistence", "Reporting"]
    avatar: str
    skills: AgentSkills
    tools: list[str]
    behavior: AgentBehavior
    system_prompt: str
    constraints: list[str]
    performance: AgentPerformance | None = None


class TargetPort(CamelModel):
    port: int
    service: str
    state: str


class Target(CamelModel):
    id: str
    ip: str
    hostname: str
    os: str
    tags: list[str]
    status: Literal["in-scope", "out-of-scope"]
    phase: Literal["recon", "enumeration", "exploitation", "post-exploitation", "complete"]
    risk: int
    assigned_agents: list[str]
    ports: list[TargetPort]


class Finding(CamelModel):
    id: str
    title: str
    severity: Literal["critical", "high", "medium", "low", "info"]
    cve: str
    target: str
    agent: str
    timestamp: str
    description: str
    proof: str
    mitre: str


class TimelineEvent(BaseModel):
    """Timeline rows match the UI mock (no camelCase renames)."""

    model_config = ConfigDict(populate_by_name=True)

    id: str
    timestamp: str
    agent: str
    action: str
    target: str
    type: Literal["info", "success", "warning", "error"]


class AttackStep(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    from_: str = Field(validation_alias="from", serialization_alias="from")
    to: str
    technique: str
    finding: str | None = None
    severity: Literal["critical", "high", "medium", "low", "info"]


class CollabTask(CamelModel):
    id: str
    title: str
    assigned_to: str
    status: Literal["pending", "in-progress", "done"]


class CollabNote(CamelModel):
    id: str
    agent: str
    content: str
    timestamp: str

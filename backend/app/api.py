"""HTTP routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.schemas import Agent, AgentCreate, AttackStep, CollabNote, CollabTask, Finding, Target, TimelineEvent
from app.store import EngagementStore, store

router = APIRouter(prefix="/api")


def get_store() -> EngagementStore:
    return store


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/agents", response_model=list[Agent])
def get_agents(s: EngagementStore = Depends(get_store)) -> list[Agent]:
    return s.list_agents()


@router.post("/agents", response_model=Agent)
def post_agent(body: AgentCreate, s: EngagementStore = Depends(get_store)) -> Agent:
    return s.add_agent(body)


@router.get("/targets", response_model=list[Target])
def get_targets(s: EngagementStore = Depends(get_store)) -> list[Target]:
    return s.list_targets()


@router.get("/findings", response_model=list[Finding])
def get_findings(s: EngagementStore = Depends(get_store)) -> list[Finding]:
    return s.list_findings()


@router.get("/timeline", response_model=list[TimelineEvent])
def get_timeline(s: EngagementStore = Depends(get_store)) -> list[TimelineEvent]:
    return s.list_timeline()


@router.get("/attack-steps", response_model=list[AttackStep])
def get_attack_steps(s: EngagementStore = Depends(get_store)) -> list[AttackStep]:
    return s.list_attack_steps()


@router.get("/collaboration/tasks", response_model=list[CollabTask])
def get_tasks(s: EngagementStore = Depends(get_store)) -> list[CollabTask]:
    return s.list_tasks()


@router.get("/collaboration/notes", response_model=list[CollabNote])
def get_notes(s: EngagementStore = Depends(get_store)) -> list[CollabNote]:
    return s.list_notes()

"""Read-only, run-scoped AquaRoute result explanations."""

import os
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class RunLookup(BaseModel):
    model_config = ConfigDict(extra="forbid")
    run_id: str = Field(min_length=1, max_length=128)


def explain_result(result: dict[str, Any]) -> str:
    """Deterministic grounded fallback; do not infer unrecorded values."""
    water = result["result"]["water"]
    source = result["source_kind"]
    lines = [f"Run {result['run_id']} completed ({source} provenance)."]
    for key, label in (("runoff_m3", "Runoff"), ("peak_ponding_m3", "Peak ponding"), ("end_ponding_m3", "End ponding")):
        value = water.get(key)
        lines.append(f"{label}: {value} m³." if value is not None else f"{label}: unavailable; not reported.")
    lines.append("This is a model result, not an observation or safety assessment. It does not approve engineering work.")
    manifest = result.get("manifest") or {}
    assumptions = manifest.get("assumptions", [])
    if assumptions:
        lines.append("Assumptions: " + "; ".join(assumptions))
    limitations = result.get("warnings", [])
    if limitations:
        lines.append("Limitations: " + "; ".join(limitations))
    return " ".join(lines)


def _ask_adk(run_id: str, question: str, fallback: str, result: dict[str, Any]) -> str:
    from google.adk.agents import Agent
    from google.adk.runners import Runner
    from google.adk.sessions import InMemorySessionService
    from google.genai import types

    def get_run(requested_run_id: str) -> dict[str, Any]:
        """Return the validated completed result for this exact run only."""
        RunLookup(run_id=requested_run_id)
        if requested_run_id != run_id:
            return {"error": "Only the requested run is in scope"}
        return result

    agent = Agent(
        model="gemini-2.0-flash",
        name="aquaroute_advisor",
        instruction=("Answer the user's question using only facts returned by get_run. Call it for the requested run. "
                     "Do not calculate, invent values, recommend or approve interventions. "
                     "State provenance, assumptions, limitations, and that this is not an approval."),
        tools=[get_run],
    )
    sessions = InMemorySessionService()
    session = sessions.create_session_sync(app_name="aquaroute", user_id="local")
    runner = Runner(agent=agent, app_name="aquaroute", session_service=sessions)
    events = runner.run(user_id="local", session_id=session.id, new_message=types.Content(
        role="user", parts=[types.Part(text=f"Question: {question}\nRequested run ID: {run_id}")]))
    return " ".join(part.text for event in events if event.content for part in (event.content.parts or []) if part.text)


def answer(run_id: str, question: str, lookup, provider=_ask_adk) -> tuple[str, str]:
    RunLookup(run_id=run_id)
    result = lookup(run_id)
    if result is None:
        raise LookupError("Run not found")
    if result.get("status") != "succeeded" or not isinstance(result.get("result"), dict):
        raise LookupError("Run is not complete")
    fallback = explain_result(result)
    if not os.getenv("GOOGLE_API_KEY"):
        return fallback, "template"
    try:
        return provider(run_id, question, fallback, result) or fallback, "adk"
    except Exception:
        return fallback, "template"

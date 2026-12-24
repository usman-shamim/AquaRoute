# Advisor

`POST /v1/advisor` accepts `{ "run_id": "...", "question": "..." }` and only reads that run's stored result. Missing or incomplete runs return 404. The deterministic template is always available; set `GOOGLE_API_KEY` to enable the Google ADK Gemini path. The validated request question is forwarded as untrusted user text, while the only grounding tool returns the already-selected completed run and rejects other run IDs. Live provider behavior is unverified unless an approved credential is configured; a smoke test requires an approved `GOOGLE_API_KEY`, network access to Google's Gemini API, and explicit authorization to incur provider usage. Tests mock the provider boundary and never make network requests. Gemini is read-only, and does not approve or authorize engineering interventions.

From the repository root, start the API with `uv run --group dev uvicorn services.api.app:app --reload`. Test with `uv run --group dev pytest -q tests/test_advisor.py`.

Answers must be treated as explanatory text, not operational or safety guidance. Synthetic provenance, model assumptions and recorded warnings remain visible; missing measurements are not replaced with zero.

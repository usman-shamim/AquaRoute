# Advisor

`POST /v1/advisor` accepts `{ "run_id": "...", "question": "..." }` and only reads that run's stored result. Missing or incomplete runs return 404. The deterministic template is always available; set `GOOGLE_API_KEY` to enable the Google ADK Gemini path. Live provider behavior is unverified unless the authorized key is configured. Gemini is read-only, and does not approve or authorize engineering interventions.

From the repository root, start the API with `uv run --group dev uvicorn services.api.app:app --reload`. Test with `uv run --group dev pytest -q tests/test_advisor.py`.

Answers must be treated as explanatory text, not operational or safety guidance. Synthetic provenance, model assumptions and recorded warnings remain visible; missing measurements are not replaced with zero.

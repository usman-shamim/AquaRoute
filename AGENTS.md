# AquaRoute agent routing

Keep this file as an index; authoritative project contracts live in the linked docs. Do not treat synthetic fixtures as pilot evidence.

- Product scope, safety boundaries, delivery stages and ownership: [`docs/PRD.md`](docs/PRD.md), [`docs/AQUAROUTE.md`](docs/AQUAROUTE.md).
- API and schemas, provenance, numeric/human-review boundaries, UI handoff: [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md), `schemas/`.
- Scientific assumptions and contract gaps: [`docs/SCIENTIFIC_METHOD.md`](docs/SCIENTIFIC_METHOD.md).
- Data, credential, licensing and evidence prerequisites: [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md).
- Acceptance gates and verified checks: [`docs/VALIDATION.md`](docs/VALIDATION.md).
- Dependency-ordered implementation backlog and current status: [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

## Working rules

1. Preserve null-as-unknown, provenance, fixture compatibility and explicit synthetic labels.
2. Do not make operational, safety, accuracy or construction claims; no autonomous dispatch, closure or approval.
3. Deterministic Python owns all numerical calculations and rankings; any advisor is read-only over completed validated results.
4. Keep UI work under `apps/web/`; contract changes require the contract owner and coordinated fixture/consumer updates.
5. Keep credentials and restricted raw data out of Git. Verify prerequisites before acquisition or pilot claims.
6. Run the starter check with `python3 tests/check_examples.py`; see `docs/VALIDATION.md` for unimplemented gates.

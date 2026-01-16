## Fretboard Notation Refactor (Phase 0)

Purpose: document the target state and constraints before wiring new notation logic.

### Goals
- Use shared notation types/utilities from `@fretstop/types` (`notation` exports such as `ScaleType`, `PatternKind`, `CAGED_PATTERNS`, `SCALE_DEFINITIONS`, `renderPattern`, `pitch` helpers).
- Drive fretboard rendering from pitch class, scale/arpeggio/triad choice, and pattern geometry (including CAGED shapes), with Nashville toggle handled via notation rendering.
- Keep legacy frontend controls/hooks/reducers untouched until parity is validated; build new code under `packages/frontend/src/refactor`.

### Constraints
- Do not change existing frontend types or state used by the current implementation.
- New store slice/selectors should live in `store/reducers/notation` and `store/notation-selectors.ts` without modifying the `guitar` slice.
- New UI/logic goes under `refactor/controls`, `refactor/hooks`, `refactor/components`; legacy controls/hooks stay in place during validation.
- Rendering helpers should rely on notation geometry/pattern data only; avoid duplicating fret/note math in the frontend.

### Current Logic (to inventory in Phase 1)
- Legacy sources: `components/fretboard/Fretboard.tsx`, `hooks/useFretboardDispatch.ts`, `store/selectors.ts`, `store/reducers/guitar`.
- Legacy types: `src/types/music-theory-types.ts` (frontend-only) — keep unchanged while adding the new slice.

### Target Inputs & Model
- `rootPitchClass` (notation `PitchClass`)
- `tonality` (`major | minor`)
- `scaleType` (notation `ScaleType`)
- `patternKind` (`scale | caged | arpeggio | triad`)
- `patternGeometryId` (one of `PATTERNS` or `CAGED_PATTERNS`)
- `useNashville` toggle
- Optional degree filter for arpeggio/triad rendering (use `degreeWhitelist` in `renderPattern`).

### Verification Plan
- Build a parallel UI surface that consumes only the new notation slice/hooks/components.
- Use legacy as reference **only** for known-good cases: major, natural minor, blues, and major pentatonic with 1E–7F patterns (major context only). Legacy does not support minor pentatonic selection and is unreliable for arpeggios/CAGED/triads.
- Validate everything else against notation specs (scale/arpeggio/triad definitions, CAGED geometries) rather than legacy output.
- Establish a scenario matrix: (a) legacy-parity scenarios for the supported set above; (b) spec-conformance scenarios for minor pentatonic, modes, arpeggios/triads, and CAGED shapes.



Tests: integration flow updates markers when controls change.
Phase 6 — Validation Matrix
Legacy-parity cases (compare against old UI): major, natural minor, blues, major pentatonic with 1E–7F (major context).
Spec-conformance cases (compare against notation defs, not legacy): minor pentatonic, modes, arpeggios/triads, CAGED shapes.
Add automated parity/spec tests under refactor/parity or similar.
Phase 7 — Cutover
Swap legacy imports to the new slice/hooks/controls once validation passes.
Clean up legacy notation paths; keep guitar slice until confirmed unused.
Final regression tests across scenarios above.
If you want, I can start Phase 1 by scaffolding the notation slice/selectors and tests.

# Guitar Fretboard Rendering Architecture (Authoritative)

This document defines the REQUIRED architecture and rendering logic for displaying scales, patterns,
blues, and modes on a guitar fretboard.

The goal is correctness, consistency, and the elimination of hard-coded exceptions.

---

## 1. Core Concepts (Must Remain Separate)

### 1.1 Pattern Geometry (Physical Layer)

Pattern geometries define ONLY physical fret locations.

They answer:

> “Where can the fingers go?”

Examples:

- 1E, 2D, 3C, 4B, 5A, 6G, 7F
- (Later) CAGED shapes

PatternGeometry:

- Is scale-agnostic
- Never changes for major, minor, pentatonic, blues, or modes
- Always contains ALL diatonic degree slots it physically supports

❌ Pattern geometry MUST NOT:

- Encode scale rules
- Encode blues logic
- Encode degree filtering
- Encode pedagogy decisions

---

### 1.2 Scale Definition (Theoretical Layer)

Scale definitions control WHICH degrees are valid.

They answer:

> “Which notes matter?”

Examples:

- Major (Ionian): 1 2 3 4 5 6 7
- Natural Minor (Aeolian): 1 2 ♭3 4 5 ♭6 ♭7
- Minor Blues: 1 ♭3 4 ♭5 5 ♭7
- Pentatonic: subset of diatonic

ScaleDefinition:

- Defines degree set
- Defines alterations (♭ / ♯)
- Never redefines geometry

---

### 1.3 Rendering Layer (Mechanical Logic)

Rendering combines geometry + scale:

1. Load PatternGeometry
2. Anchor geometry using reference degree
3. Resolve pitches to fretboard
4. Apply ScaleDefinition → filter degrees
5. Deduplicate duplicate degrees using preference rules
6. Render remaining notes

---

### 1.4 Pedagogy Layer (Optional, Post-Processing)

Pedagogy is OPTIONAL and separate.

It answers:

> “Is this musically useful to highlight?”

Pedagogy:

- NEVER affects geometry
- NEVER removes notes from computation
- MAY hide or de-emphasize patterns visually

---

## 2. Blues Is NOT a Pattern Type

Blues scales DO NOT define patterns.

❌ There must be NO logic like:

```ts
if (scaleType === "blues") useBluesPattern()
```

✅ Blues uses:

- The SAME PatternGeometry (1E–7F)
- A DIFFERENT ScaleDefinition

Blues “boxes” traditionally taught are:

- Pedagogical conventions
- Not distinct geometries
- Not exhaustive

3. Degree Deduplication Rule (Critical)

When the SAME scale degree appears multiple times within a pattern:

Preference order:

1. Prefer the degree on the higher string number (closer to string 1)
2. If tied, prefer the lower fret
3. If still tied, prefer the earlier scale sequence

This rule MUST be applied after scale filtering. This rule explains:

- Why some degrees appear once visually
- Why some boxes seem to “collapse”
- Why blues boxes appear reduced

4. Why Some Blues Boxes Are Traditionally Skipped

All 7 patterns are valid.

However:

- Some patterns contain very few blues degrees
- Some introduce almost no new finger options
- Some have weak tonic presence

Teachers skip them manually.

This is NOT a geometry concern.

5. Pedagogy Heuristic

function isMusicallyUseful(patternNotes) { return countDegree(patternNotes, 1) >= 2; }

This approximates:

- Traditional blues box teaching
- Without deleting geometry
- Without special cases

Pedagogy filters must NEVER alter the underlying model

6. Explicit Forbidden Behaviors

❌ Creating special “blues pattern” geometries ❌ Hard-coding missing degrees per scale ❌ Encoding
pedagogical bias into pattern definitions ❌ Rendering logic that branches on scaleType to select
patterns

7. Architecture Summary (Non-Negotiable) Layer Responsibility PatternGeometry Physical layout
   ScaleDefinition Degree selection Rendering Merge + dedupe Pedagogy filtering out patterns that
   don't provide value

Once implemented correctly:

- No degree will ever be “missing”
- Blues behaves naturally
- Modes, pentatonics, and diatonic scales align
- CAGED integrates cleanly later

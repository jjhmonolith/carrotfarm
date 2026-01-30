# Phase 3 - Missions + Grandpa NPC (Progression + Q&A)

Goal:
- Add a mission system that teaches Python concepts step-by-step.
- Make Grandpa NPC the delivery mechanism for missions and feedback.
- Add a Q&A feature where players ask Grandpa about code/farm rules.

Outcome:
- Player can complete a chapter of missions with NPC guidance and feedback.

---

## Mission System (Data-Driven)

Mission file fields (suggested JSON):
- `id`, `title`, `story`
- `learning_goal` (e.g. "for loop with range")
- `allowed_api` (optional restrictions per mission)
- `start_state` (farm preset)
- `objectives` (one or more)
- `success_message`, `fail_message`
- `hints` (tiered: hint1, hint2, hint3)
- `starter_code` (optional)

Objective types:
- harvest_count >= N
- specific crop at (x,y) ready/harvested
- row/col pattern completed
- code constraints (optional):
  - must use `for`
  - must define a function

Success evaluation:
- Prefer simulation-based checks (state/result).
- Code-structure checks should be minimal and gentle (AST lookups).

---

## Grandpa NPC System

Persona:
- Name: Grandpa Hobakseed ("Hobakssi" as a nickname)
- Tone: warm, old-fashioned, metaphor-rich, never shaming
- Style: short (1-2 sentences), specific, actionable

Visual spec (2D portrait):
- Straw hat, round glasses, small beard, overalls, hoe in hand
- 4 expressions: neutral, happy, worried, thinking

Dialog triggers:
- game start
- mission start
- code run (success/failure)
- mission success/failure
- Q&A answer delivered

Dialog templates (data-driven):
- Use placeholders: `{mission_title}`, `{hint}`, `{error_type}`

Anti-spoiler policy:
- Default: Grandpa provides hints, not full code solutions.
- Optional setting: "Show full solution" for accessibility.

---

## Q&A Feature (Ask Grandpa)

UX:
- A small "Ask Grandpa" button (or `?` hotkey).
- Text input opens; player types a question.
- Grandpa answers in the dialog bubble; also logs to console.

Implementation:
- Simple keyword/topic classifier (first version):
  - normalize text (lowercase, strip punctuation)
  - check keyword lists in `qa_kb.json`
  - fallback to "related hints" for current mission

Knowledge base categories:
- Python basics: variables, if, for, while, list/dict, functions
- Errors: SyntaxError, NameError, TypeError
- Farm rules: growth, watering, harvesting, coordinates
- API usage: plant/water/harvest/tick/grid

Answer style:
- 1 short explanation + 1 mini example (<= 4 lines)
- avoid advanced topics unless asked

---

## Content: Chapter 1 (Example Set)

Mission count target for first playable chapter:
- 8 missions total

Suggested progression:
1) Plant at a coordinate (function call + arguments)
2) Water a single cell (sequence of statements)
3) Tick time and harvest (state change)
4) Use a variable for crop name or count
5) if: harvest only ready crops
6) for + range: water row 0
7) nested loops: water entire grid (optional)
8) function: define `water_row(y)`

---

## Acceptance Checklist

- Mission selection + start works (loads start_state).
- Objectives display clearly (no hidden rules).
- On success/failure:
  - objective result is shown
  - Grandpa reacts with appropriate tone + hint
- Q&A works for at least 20 topics.
- At least 8 missions in Chapter 1 are completable.


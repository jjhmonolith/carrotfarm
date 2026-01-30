# CarrotFarm - Development Guidelines (Vibe-Coding Friendly)

This folder contains the planning docs for building a Python learning game:
a 5x5 abstract farm where players automate farming tasks by writing Python code.

Principles:
- Always keep the game runnable (even if feature-incomplete).
- Prefer small vertical slices over big rewrites.
- Make learning outcomes explicit in every mission.
- Make feedback immediate, kind, and actionable (via Grandpa NPC + UI).

Doc Map:
- `00_GUIDELINES.md`: this file (how we work + project guardrails)
- `01_PHASE_0_FOUNDATION.md`: scaffolding, architecture, dev loop
- `02_PHASE_1_FARM_SIMULATION.md`: grid, crops, actions, deterministic sim
- `03_PHASE_2_CODE_EXECUTION.md`: safe code runner, API, error UX
- `04_PHASE_3_MISSIONS_NPC.md`: mission system, Grandpa dialogs, Q&A
- `05_PHASE_4_UI_POLISH.md`: UI/UX, animation, audio, accessibility
- `06_PHASE_5_CONTENT_RELEASE.md`: content pipeline, balance, packaging

---

## Product Pillars (Non-Negotiables)

1) Learn-by-Automating
- The "fun" is turning manual repetitive tasks into short code.
- Every mission introduces exactly one new concept (or one new twist).

2) Fast Feedback Loop
- Running code updates the 5x5 grid immediately.
- Errors are explained in plain language, with a suggestion to fix.

3) Friendly Grandpa NPC
- Missions are delivered through a warm character.
- Success is celebrated; failure is reframed as "compost for growth".
- Grandpa provides hints and explanations but avoids dumping full solutions
  (unless a "show solution" mode is explicitly enabled).

4) Minimal, Readable Core
- The simulation is deterministic by default.
- Data-driven missions/dialogs (JSON) to avoid hardcoding content.

---

## Recommended Tech Stack (Default Choice)

Runtime:
- Python 3.11+

Rendering/UI:
- `pygame-ce` (core rendering + input)
- Optional: `pygame_gui` (text input, buttons, panels)

Packaging:
- Optional: `pyinstaller` for simple distribution

Why this choice:
- `pygame-ce` is battle-tested for 2D and is friendly for iterative builds.
- UI can start minimal (custom) and later be upgraded with `pygame_gui`.

---

## Architecture Overview (Target Shape)

Keep the codebase split by responsibilities:
- `core/`: pure simulation (no pygame), deterministic and unit-testable
- `game/`: orchestration (turn stepping, mission state)
- `code/`: sandboxed execution + API wrapper
- `ui/`: rendering + widgets (pygame)
- `data/`: JSON for crops, missions, dialogs, Q&A

Key rule:
- `core/` must not import pygame or UI libraries.

---

## Gameplay Model (Quick Spec)

Farm:
- 5x5 grid
- Each cell has: `crop_type`, `growth_stage`, `water_level`, `is_ready`

Time:
- Either "one action = one tick" or explicit "end turn".
- Keep it deterministic. If randomness is added later, seed it per mission.

Actions:
- `plant(x, y, crop)`
- `water(x, y)`
- `harvest(x, y)`
- Optional: `fertilize(x, y)`

---

## Learning Model (How Missions Teach)

Mission design rules:
- One new concept per mission.
- Provide a "manual" path (buttons) AND a "code" path (script).
- Encourage refactoring: repeated actions -> loops/functions.
- Avoid hidden requirements; show objectives explicitly.

Difficulty ramp:
- Start with direct coordinates (plant at (1,1)).
- Then patterns (water row 0).
- Then selection (harvest only ready crops).
- Then abstraction (make a helper function).

---

## Grandpa NPC: Tone + Responsibilities

Persona:
- Warm, old-fashioned, metaphor-rich, never shaming.

Responsibilities:
- Deliver mission: story hook + objective + learning hint
- React: success/failure + nudge toward improvement
- Explain: answer questions about code and farm rules
- Encourage: keep the player moving forward

Anti-goals:
- Do not insult the player.
- Do not "solve the mission" unless player explicitly asks for a solution
  AND the game has a "spoiler" toggle enabled.

---

## QA / Definition of Done (Per Phase)

Each phase is "done" when:
- The game launches and the main loop runs without crashes.
- The phase's acceptance checklist is satisfied.
- At least a minimal manual test path exists.
- Core simulation behavior has unit tests where applicable.

Manual testing checklist (baseline):
- Start game -> see 5x5 grid
- Do at least one action (manual or code) -> state changes
- Run code -> console logs show results/errors
- Mission state updates -> success/failure visible

---

## Vibe-Coding Workflow (Practical)

Suggested rhythm per feature:
1) Make it visible: add a placeholder UI element with fake data.
2) Make it real: connect to simulation state.
3) Make it safe: handle edge cases + errors.
4) Make it feel good: animation/sound/microcopy.

Commit style (if using git):
- Small commits, each keeps the game runnable.


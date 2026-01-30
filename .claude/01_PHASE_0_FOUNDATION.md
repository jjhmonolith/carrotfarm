# Phase 0 - Foundation (Scaffolding + Dev Loop)

Goal:
- Create a runnable game skeleton that shows the core layout:
  5x5 grid, mission panel, Grandpa NPC panel, code panel, console output.
- Establish an architecture that keeps simulation testable and UI isolated.

Outcome:
- A window opens, renders a 5x5 board, and supports basic input.
- The app can be run in a single command (documented).

---

## Scope

In:
- Project structure (`src/` layout or equivalent)
- Basic pygame window + main loop
- Simple scene layout (grid + panels)
- Minimal data loading stub (JSON placeholders)
- Logging/console area (UI log list or terminal print)

Out (later phases):
- Real crop growth logic
- Safe code execution
- Full mission system

---

## Deliverables

1) Repository layout
- `src/` (or flat) with separated modules: `core/`, `ui/`, `game/`, `data/`

2) Game entrypoint
- `python -m ...` or `python src/main.py` launches the app

3) UI layout prototype
- Left: 5x5 grid
- Right: Mission + Grandpa portrait + dialog bubble
- Bottom: Code editor area + Run button + Console panel

4) Data placeholders
- `data/crops.json` (at least 2 crops)
- `data/missions/ch1_*.json` (at least 2 missions skeleton)
- `data/npc/dialog_templates.json` (basic templates)
- `data/npc/qa_kb.json` (basic Q&A entries)

---

## Technical Plan

Window + loop:
- fixed resolution (e.g. 1200x800), scalable later
- deterministic timestep (lock at 60fps)

UI strategy:
- Start with simple custom UI rectangles + text.
- If using `pygame_gui`, integrate it early to avoid rewriting input widgets.

Input:
- Mouse: click on grid cells, click buttons
- Keyboard: focus code input; `Ctrl+Enter` run code; `?` open Q&A

Logging:
- A ring buffer of last N messages to show in console panel.

---

## Acceptance Checklist

- App launches and renders:
  - 5x5 grid with coordinate labels
  - a "Run" button (even if it does nothing)
  - Grandpa panel with a placeholder portrait and a sample line
- Clicking a grid cell highlights it.
- Console panel can append messages (hardcoded for now).
- No crashes from missing data files (fallbacks exist).

---

## Risks + Mitigations

Risk: UI complexity too early.
- Mitigation: start with simple rectangles; upgrade to `pygame_gui` only
  if text input becomes painful.

Risk: Mixing simulation and rendering.
- Mitigation: enforce `core/` contains only pure logic; UI reads state.


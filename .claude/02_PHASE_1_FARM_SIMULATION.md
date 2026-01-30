# Phase 1 - Farm Simulation (5x5 Deterministic Core)

Goal:
- Implement the farm simulation as a pure Python module with unit tests.
- Make manual UI actions (plant/water/harvest) update the simulation state.

Outcome:
- The player can play a tiny loop manually: plant -> water -> advance time ->
  harvest, seeing clear state changes on the 5x5 grid.

---

## Scope

In:
- 5x5 grid model + cell state machine
- Crop definitions (growth time, water needs, value)
- Turn/tick system
- Manual actions through UI
- Save/load (optional, simple JSON) if it helps iteration

Out:
- Code execution sandbox (Phase 2)
- Missions gating (Phase 3)

---

## Simulation Rules (Concrete)

Grid coordinates:
- x: 0..4 (left to right)
- y: 0..4 (top to bottom)

Cell state:
- empty: no crop
- planted: has crop + growth_stage=0
- growing: growth_stage in [1..(max-1)]
- ready: growth_stage == max_stage AND ready_to_harvest=True

Tick:
- Each tick tries to advance growth for planted cells if watered enough.
- Minimal rule (start simple):
  - watering increases `water_level` by 1 (capped)
  - a crop needs `water_per_stage` water to grow one stage
  - when growth advances, it consumes water (or resets water_level)

Crop config example:
- carrot: max_stage=3, water_per_stage=1, ticks_per_stage=1
- potato: max_stage=4, water_per_stage=1, ticks_per_stage=2
- corn: max_stage=5, water_per_stage=2, ticks_per_stage=2

Notes:
- Keep the first version extremely simple and understandable.
- "Fun" comes from automation, not complex agriculture.

---

## Public API (used by UI and later by Code Runner)

Core simulation should expose methods like:
- `plant(x, y, crop_type)`
- `water(x, y)`
- `harvest(x, y) -> harvested_item | None`
- `tick(n=1)`
- `get_cell(x, y) -> CellView`
- `serialize()` / `deserialize()` (optional)

All actions return structured results:
- success/failure
- reason codes (e.g. "cell_not_empty", "not_ready")

---

## UI Rendering (State Visualization)

Cell visuals:
- empty: light soil tile
- planted: seed icon
- growing: small sprout -> leafy sprout
- ready: brighter color + sparkle indicator

Overlay:
- small stage indicator (0..max)
- optional water droplet count

---

## Tests

Unit tests for:
- planting rules (cannot plant on occupied cell)
- watering rules (caps, only when planted)
- growth progression (given enough water/ticks)
- harvest rules (only when ready)

Determinism:
- No randomness in core rules unless seeded.

---

## Acceptance Checklist

- Manual buttons or clicks allow:
  - plant carrot on selected cell
  - water selected cell
  - advance time (tick)
  - harvest when ready
- Grid display updates immediately after each action.
- Console logs show action results ("watered (2,1)").
- Unit tests pass for core simulation.


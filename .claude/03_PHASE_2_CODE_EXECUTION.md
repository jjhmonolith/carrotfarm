# Phase 2 - Code Execution (Safe Runner + Learning UX)

Goal:
- Let players write Python snippets to control the farm via a tiny API.
- Provide safe execution constraints and helpful error messages.

Outcome:
- "Run Code" executes player code, updates the farm, and shows results/errors.
- Players can solve at least 2 missions purely by code.

---

## Scope

In:
- Code editor input (basic multiline)
- Safe-ish sandbox for beginner code
- Exposed API functions: plant/water/harvest/tick + grid read
- Error mapping into friendly messages
- Execution limits (time/ops) to prevent freezing

Out:
- Full mission progression (Phase 3), advanced Q&A

---

## Sandbox Strategy (Pragmatic)

Threat model:
- Player code must not access filesystem/network/process APIs.
- Player code must not hang the game (infinite loops).

Approach (recommended):
- Parse user code with `ast`.
- Reject disallowed nodes and names (imports, attribute access on modules, etc).
- Execute with a restricted `globals` dict:
  - allow only safe builtins (`range`, `len`, `min`, `max`, `enumerate`, etc.)
  - disallow `open`, `exec`, `eval`, `__import__`, `globals`, `locals`, etc.
- Provide a "step counter" or "tick budget":
  - simplest: set a hard time limit (thread or signal)
  - better: AST transform that increments a counter per loop/statement

Important note:
- Perfect sandboxing is hard in pure Python; this is "education-grade".
- Make constraints explicit to players (Grandpa can explain).

---

## Player-Facing API

Minimum:
- `plant(x, y, crop="carrot")`
- `water(x, y)`
- `harvest(x, y)`
- `tick(n=1)`
- `grid`: read-only 5x5 structure containing cell info

Design:
- `grid` entries should be simple dict-like objects:
  - `{"crop": "carrot", "stage": 2, "ready": false}`
- Avoid exposing internal classes to keep learning simple.

Example teaching snippet:
```python
for x in range(5):
    water(x, 0)
tick(1)
```

---

## Error UX (Friendly + Actionable)

Map raw errors to "learning errors":
- `SyntaxError`: show the line and explain common causes
- `NameError`: "you used a name that doesn't exist; did you mean ..."
- `TypeError`: explain mismatched argument count/types
- Infinite loop/time limit: explain loops need an ending condition

Grandpa should react too:
- "Looks like the letters got tangled. Check your colon after if/for."

---

## Acceptance Checklist

- Code panel supports multiline editing + Run (button + Ctrl+Enter).
- Running a safe snippet calls farm API and updates grid.
- Disallowed code (e.g. `import os`) is rejected with a clear message.
- Infinite loop is stopped and the game remains responsive.
- At least 2 demo scripts exist in a "Examples" dropdown:
  - water row 0
  - harvest all ready cells


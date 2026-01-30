# Phase 4 - UI Polish (Feel-Good Learning UI)

Goal:
- Make the UI "smooth" and emotionally supportive.
- Improve readability, animation, and feedback loops.

Outcome:
- The game feels intentional: clear typography, cohesive colors, subtle motion.

---

## Visual Direction

Theme:
- warm farm notebook / cozy workshop
- soft beige background, muted greens, carrot-orange accents

Palette (example; tune later):
- background: #F6F0E6
- panel: #FFF8EE
- soil: #C9A27D
- plant green: #6FA36F
- carrot orange: #E07A3F
- warning: #C65A5A
- text: #2B2B2B

Typography:
- Prioritize readability in code area (monospace).
- UI text: a clean sans-serif.
- Title: optional friendly display font.

---

## Layout Improvements

Grid:
- clear cell hover/selection states
- small icons, minimal clutter

Code editor:
- line numbers (optional)
- highlight current line
- show last run status (success/fail)

Console:
- grouped messages (info/warn/error)
- clickable error line reference (optional)

Grandpa panel:
- portrait + expression changes
- dialog bubble with typewriter effect (optional)

---

## Motion + Feedback

Animation rules:
- keep animations short (150-300ms)
- use easing (ease-out) for friendliness
- avoid constant motion (fatigue)

Suggested animations:
- cell growth: scale-in or fade-in sprout
- ready-to-harvest: subtle sparkle pulse
- success: gentle confetti burst (small)
- error: soft shake on code panel + red highlight

Audio (optional but recommended):
- water: tiny splash
- plant: soft "pop"
- harvest: satisfying "snap"
- success: short chime

---

## Accessibility / Comfort

- Provide speed control for typewriter effect.
- "Reduced motion" toggle.
- "Show full solution" toggle (spoiler mode).
- Colorblind-friendly contrasts for state differences.

---

## Acceptance Checklist

- UI is readable at common resolutions (laptop 13" and up).
- Interaction feedback is clear (hover, click, run).
- Errors are easy to spot and understand.
- Animations do not block input.


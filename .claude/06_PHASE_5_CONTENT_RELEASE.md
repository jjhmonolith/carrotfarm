# Phase 5 - Content + Release (Balance, Packaging, Shipping)

Goal:
- Expand content safely (more missions, crops, Q&A).
- Package the game for easy distribution and demos.

Outcome:
- A polished demo build with multiple chapters and stable performance.

---

## Content Pipeline

Data-driven content:
- Missions: `data/missions/chX_*.json`
- NPC dialogs: `data/npc/dialog_templates.json` + per-mission lines
- Q&A KB: `data/npc/qa_kb.json`
- Crops: `data/crops.json`

Authoring rules:
- Each mission declares its "learning_goal".
- Each mission includes 3-tier hints.
- Each mission includes an explicit success condition.

Balance goals:
- Keep missions short (30s - 3m each for beginners).
- Avoid requiring perfect typing; accept multiple solutions.

---

## QA / Playtesting

Playtest loop:
- watch a beginner attempt Chapter 1 without help
- record friction points (confusing UI, unclear error messages)
- update Grandpa hints + objectives wording

Bug categories to watch:
- sandbox bypass / crash
- mission false positives/negatives
- UI input focus issues
- non-deterministic growth causing confusion

---

## Packaging

Options:
1) Python source distribution (fastest for dev)
2) `pyinstaller` one-folder build for Windows/macOS

Release checklist:
- includes license notes for fonts/assets
- includes controls/help screen
- stable framerate on typical laptops

---

## Post-MVP Enhancements (Optional)

- Daily challenges (seeded missions)
- Sandbox "free play" mode (no mission)
- Export/share code snippets
- Simple achievements ("First Loop", "First Function")

---

## Acceptance Checklist

- Chapter 1 + 2 content is playable end-to-end.
- Build can be packaged and run on a fresh machine with minimal steps.
- No critical sandbox escapes in common attempts (import, file, net).
- Grandpa Q&A covers the top 50 beginner questions.


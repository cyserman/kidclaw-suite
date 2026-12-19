# HOUSE.md: where everything lives

One home per thing. If it is listed here, edit it at this path and nowhere else. If it is not listed, add a line here in the same change that creates it.

| What | Lives at |
| --- | --- |
| Rules for every agent and harness | `AGENTS.md` (`CLAUDE.md` and `GEMINI.md` are symlinks to it) |
| This map | `HOUSE.md` |
| Suite facts (names, namespace, targets) | `KIDCLAW_SUITE.md` |
| Overseer audit checklist | `OVERSEER.md` |
| Human overview and Pages hosting notes | `README.md` |
| Each app | `apps/<app-name>/` (one folder per app, its own `README.md`) |
| KidClaw Explorer | `apps/kidclaw-explorer/` |
| Puff's Weather & Map (KidAtlas) | `apps/kidatlas/` |
| Recorder Quest | `apps/recorder-quest/` |
| Harmonica Quest | `apps/harmonica-quest/` |
| Heart Pocket reader | `apps/heart-pocket-reader/` |
| Builder's Bench | `apps/builders-bench/` |
| Road-trip co-pilot shell | `apps/kidclaw-roadtrip/` |
| KidRadar | `apps/kid-radar/` (move the local `kid-radar/` folder here when it is committed) |
| PlayableGenie (parked, not in git) | `apps/playablegenie/` |
| Shared curriculum, engine, voice, proxy | `shared/` |
| Launcher hub | `portal/` |
| Agent task prompts | `prompts/` |
| Build ledger (append one dated line per task) | `state/BUILD_LEDGER.md` |
| Research notes | `state/RESEARCH_NOTES.md` |
| Truth spine (never edit directly) | `state/TRUTH_SPINE.md` |
| Repo tools and checks | `scripts/` |
| CI and Pages deploy | `.github/workflows/` |
| Render blueprint | `render.yaml` |

Allowed top-level entries, read by `scripts/house_check.py`:

```house
AGENTS.md CLAUDE.md GEMINI.md HOUSE.md README.md KIDCLAW_SUITE.md OVERSEER.md render.yaml .gitignore .github .obsidian apps portal prompts scripts shared state
```

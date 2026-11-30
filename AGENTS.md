# KidClaw Builder Rules

- Scope is Leif and Louie, age 6.
- Keep all v1 apps 100% offline-first; use bundled JSON and device text-to-speech only.
- Child-facing UI must use 64px or larger touch targets.
- No ads, no external child-facing links, no unmoderated text input, and no API key in a client bundle.
- Default Android builds request no location permission.
- Do not enable Nearby Connections cabin-mesh or on-device LLM features in v1.
- After each code task, run `npm run build`, `npm run check`, or `./gradlew test assembleDebug` as applicable.
- Record exact pass/fail and a dated completed-step line in `state/BUILD_LEDGER.md`.
- Never edit `state/TRUTH_SPINE.md` directly.

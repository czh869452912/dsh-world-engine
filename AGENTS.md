# dsh-world-engine

Read [README.md](./README.md), the [long-term design principles](./docs/reference/design-principles.md), [architecture](./docs/reference/architecture.md) and [roadmap](./docs/progress/roadmap.md) first.
Use only the official TypeScript DSH host. Keep the engine independent of DSH, UI, other products and machine paths.
No direct canon writes from tools. Preserve deterministic replay and filter views before serialization.

Apply the design principles when changing tools, workflows or review rules.
- Reuse host capabilities. Give agents composable world operations and let them choose the plan.
- Enforce decidable acceptance criteria with repeatable checks. Return actionable evidence, test failure and repair, and revalidate the exact revision before adoption. Agent claims cannot satisfy a gate.
- Preserve durable progress independently of chat summaries. Keep editorial work separate from story timelines and author approval.

Run npm ci and npm run verify in this directory. Keep specs and plans in docs/progress, current docs in docs/overview or docs/reference. Do not edit generated dist files.

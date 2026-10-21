## READ FIRST: Frontend Structure

Before creating, editing, or moving any file in `src/`, you MUST read [`docs/FRONTEND_STRUCTURE.md`](docs/FRONTEND_STRUCTURE.md) and follow it.
For product behavior (roles, permissions, matching, assignment flow), read [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md).
This project uses a feature-based structure (Bulletproof React): code lives in `src/features/<feature>/`, `src/app/` is a thin routing layer, and features must never import from other features.
If a task conflicts with those rules, stop and ask instead of inventing a new convention.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

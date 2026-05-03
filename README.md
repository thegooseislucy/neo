# Neo

Neo is a local-first personal capture and task workflow for macOS. It is designed to help Lucy externalize thoughts and organize them into soft buckets without introducing guilt, rigid frameworks, or cloud dependencies.

## What it does

- `neo dump "..."` captures raw thoughts into `inbox.md`
- `neo chaos` shows the current raw inbox
- `neo tidy` shows inbox entries and explains how to move them
- `neo tidy --move` moves all inbox items into `tasks.md`
- `neo tidy categorize` interactively assigns inbox items to soft buckets
- `neo today` shows the daily focus file
- `neo today set "..."` sets today’s main focus
- `neo today add "..."` appends a note to today
- `neo today clear` clears today’s focus
- `neo done <number>` marks a task complete and archives it
- `neo tasks` lists current tasks
- `neo archive` shows completed/archive entries

## Files

- `inbox.md` — raw captured thoughts
- `tasks.md` — organized task list
- `today.md` — daily focus and notes
- `archive.md` — completed work history
- `neo.js` — main CLI implementation
- `codex.md` — your personal working preferences and boundaries
- `neo.md` — Neo principles and rules

## Goals

- low friction capture
- soft categorization, no forced deadlines
- terminal-first workflow
- local-only, manual control for now
- agent-ready structure through `codex.md`

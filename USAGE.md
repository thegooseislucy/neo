# Neo Usage

## Quick start

Capture a thought:

```bash
node neo.js dump "Remember to renew my library card"
```

View raw inbox:

```bash
node neo.js chaos
```

Review items in the inbox:

```bash
node neo.js tidy
```

Move all inbox items into tasks:

```bash
node neo.js tidy --move
```

Categorize inbox items by soft bucket:

```bash
node neo.js tidy categorize
```

## Soft buckets

`neo tidy categorize` helps you move inbox items into these categories:

- `Today-ish`
- `Soon-ish`
- `Eventually`
- `Tiny Goblin Tasks`
- `Waiting on Someone Else`

The command suggests a bucket and lets you confirm or change it.

## Daily focus

Set today’s main focus:

```bash
node neo.js today set "Finish the support ticket"
```

Add a note to today:

```bash
node neo.js today add "Check on project status"
```

Clear the today file:

```bash
node neo.js today clear
```

Show today’s content:

```bash
node neo.js today
```

## Tasks and completion

Show the current task list:

```bash
node neo.js tasks
```

Mark a task complete:

```bash
node neo.js done 1
```

Review completed/archived items:

```bash
node neo.js archive
```

## Personal context

`codex.md` stores your working preferences, boundaries, and behavior rules. The agent will use it later to provide suggestions that match your style.

## Notes

- This is intentionally manual and local-first.
- Capture first, then organize.
- No cloud sync or email actions are included yet.

# 0053: Agents propose memories, and Masa approves them

- **Status:** accepted
- **Date:** 2027-01-01

## Context

Claude Code can save notes for itself between sessions (its "auto memory"). Those notes lived in a folder on Masa's Mac, outside the repo. Other coding agents couldn't read them, and nobody reviewed them. Masa turned auto memory off, so agents needed another way to keep what they learn (issue #141).

## Decision

What agents should remember lives in the repo. An agent doesn't save a memory on its own: at the end of its reply, it proposes the exact wording and the file, and waits for Masa's approval. The rule is in [AGENTS.md](../../AGENTS.md), because something worth keeping can come up in any task.

## Consequences

- Every agent reads the same rules, and each one is reviewed like any other change.
- Something useful is lost if the agent doesn't propose it, or if Masa misses the proposal.

**Revisit if:** agents rarely propose anything and the same corrections keep coming up, or they propose so much that Masa stops reading it.

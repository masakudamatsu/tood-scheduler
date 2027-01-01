# NNNN: Short title of the decision

- **Status:** accepted <!-- or: superseded by [NNNN](NNNN-short-slug.md) -->
- **Date:** YYYY-MM-DD

## Context

What made us decide: the request, the problem, or the limit we ran into. A few sentences on how things stood and what held us back. Link to the code or docs involved. Write this after the decision is made. It's a record, not a plan for a pull request.

## Decision

What we decided, in one or two sentences. Often it's a "no": we won't build something, and the record names what already covers the need.

## Consequences

What stays simple, and what gets harder. Keep it short: a few bullet points or sentences.

**Revisit if:** what would make us look at this decision again.

---

Write a record when someone changing the code later might ask "why is it like this?" and the code can't answer. Don't write one just to note that a change shipped: git history already does that.

A code comment can point to the record, but the reason goes in the record, not in the comment.

If a decision changes, write a new record. Then set the old record's **Status** to "superseded by" the new one. Adding an exception to the old decision, or making it narrower, counts as a change: for example, "every pull request" becoming "every pull request except skill updates". The new record repeats what still holds from the old one, so a reader needs only the new record ([0035](0035-refactor-commit-type.md) and [0040](0040-coderabbit-skips-skill-updates.md) are examples).

After you write a record, add its link to the `adrs` list of each building block it shapes in [docs/primitives.md](../primitives.md). If it supersedes a record, take the old record's link out of those lists.

There is no 0039. Don't reuse the number.

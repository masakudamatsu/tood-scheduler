# 0045: A hook blocks private text in GitHub posts

- **Status:** accepted
- **Date:** 2026-12-10

## Context

The `report-friction` skill reads Claude Code's session files on Masa's Mac and writes issues about them ([0044](0044-report-friction-after-the-merge.md)). The repo is public, and session files can hold Masa's email address, paths on his Mac, and anything he pasted, including keys. The skill tells the agent not to copy any of it, but an instruction can be missed. Other skills that post to GitHub (pull request descriptions, review replies) carry the same risk.

## Decision

A Claude Code **hook** (a script Claude Code runs before each tool call, which can stop the call) checks every `gh` command that posts text: creating, commenting on or editing issues and pull requests, and `gh api`. It also reads any file passed as the body. If the text holds an email address (other than `noreply@` ones), a path on Masa's Mac, or a key in a known format (GitHub, Anthropic, Supabase, age, private keys), the command is blocked and the agent is told what to take out.

The skill's instruction stays, because the hook catches only what a pattern can describe.

We decided against:

- **Asking Masa before each post.** It catches anything, but agents that run on their own can't wait for an answer.
- **Filing friction in a private repo.** It's the only way to protect free-form private text, but it splits the issue list. Worth it if private things often come up in sessions.

## Consequences

- Known kinds of private text can't reach GitHub through Claude Code, whichever skill is running, including cloud routines that use this repo's settings.
- It doesn't catch private text with no fixed shape, such as something personal Masa mentioned.
- It doesn't see text a command builds while it runs (for example `$(cat file)`), text posted by other tools, or commit messages.
- A post that mentions an email address or a Mac path on purpose is blocked too, and has to be reworded.

**Revisit if:** the hook blocks harmless posts often, or something private reaches GitHub in a way it didn't check. Also if someone works on this repo on Linux: the hook catches only paths in Mac home folders, so it would need to catch Linux home folder paths too.

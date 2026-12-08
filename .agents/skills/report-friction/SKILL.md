---
name: report-friction
description: After a pull request is merged into main, review the sessions that made it and report what slowed the agent down as friction issues - a new issue the first time, or a comment and the friction-repeated label when the same friction was reported before. Use when Masa types /report-friction N or asks for a friction report on a merged pull request. Never use it on a pull request that isn't merged.
---

Masa has said yes to opening, commenting on, labelling and reopening `friction` issues. Don't ask him to confirm those steps. Don't change any file in the repo: this skill only writes on GitHub.

A friction is anything that cost time while making the pull request: a missing or unclear rule, a command that failed or needed several tries, a wrong guess about how a tool works, a check that failed for no good reason, a review comment that a rule could have caught, or a point where Masa had to correct the agent. Only friction that happens again gets fixed ([0039](../../../docs/adrs/0039-priority-labels-and-friction-reports.md)), so this skill's main job is to notice when a friction is a repeat.

## 1. Check the pull request is merged

`gh pr view <N> --json number,title,state,mergedAt,headRefName`. If `state` isn't `MERGED`, stop and tell Masa: friction is reported only after the merge, so the review rounds count too.

## 2. Collect what happened

From GitHub (works anywhere):

- Review comments and replies: `gh pr view <N> --json reviews,comments` and `gh api repos/masakudamatsu/tood-scheduler/pulls/<N>/comments`.
- Commits pushed after the first one, and why: `gh pr view <N> --json commits`.
- Failed or re-run checks: `gh run list --branch <headRefName> --json conclusion,name,attempt,createdAt`.

From the sessions on Masa's Mac. Claude Code saves each session as a `.jsonl` file in `~/.claude/projects/-Users-kudamatsu-projects-todo-scheduler/`, and each line records the git branch it ran on. Find every session for the pull request's branch, including `address-review` sessions and the one you're in:

```
grep -l '"gitBranch":"<headRefName>"' ~/.claude/projects/-Users-kudamatsu-projects-todo-scheduler/*.jsonl
```

The files are large, so don't read them whole. Pull out the parts that show friction, for example:

- Masa's messages: `jq -r 'select(.type=="user") | .message.content | if type=="string" then . else .[] | select(.type=="text") | .text end' <file>`
- Tool calls that failed: `jq -r 'select(.type=="user") | .message.content | arrays | .[] | select(.type=="tool_result" and .is_error==true) | .content | tostring | .[0:300]' <file>`

Then read the parts around them. If the folder isn't there (for example in a cloud session), use only what GitHub shows and say so in your final message.

## 3. List the frictions

Write one line per friction, naming its **cause**, not the task. For example "`gh issue list` shows only the newest 30 issues", not "Picking the next issue missed some". Leave out problems that were plainly one-time bad luck, such as a network error that went away on retry.

## 4. Match each friction against earlier reports

Read the title and body of every `friction` issue, open and closed. `gh issue list` shows only 30 by default, so ask for all of them:

```
gh issue list --state all --limit 1000 --search "label:friction" --json number,title,state,labels,body
```

Decide whether each friction has the same cause as an earlier issue. Different wording, or a different task, can still be the same cause.

## 5. Report

**Seen before** (an issue with the same cause exists):

1. Comment on it: "Happened again in #<N>:", then what happened this time, in two or three sentences.
2. Add the `friction-repeated` label, and a priority label (`P0` to `P3`) if it has none. Pick the priority by how much time it costs and how often it's likely to come back.
3. If it's closed, reopen it: `gh issue reopen <number>`.

**First time:**

1. Open an issue: `gh issue create --label friction --title "<the cause>" --body-file -`. `gh` can't fill in a form, so write the body with the headings of [.github/ISSUE_TEMPLATE/friction.yml](../../../.github/ISSUE_TEMPLATE/friction.yml).
2. Add no priority label, so no agent works on it yet. The one exception: a friction that put data at risk or broke a "Never do" rule in AGENTS.md gets `P0` now.

If nothing slowed you down, don't open or comment on any issue. Say so in your final message.

## Keep private things out

The repo is public, and session files can hold Masa's email address, paths on his Mac, and anything he pasted. Describe each friction in your own words. Never copy text from a session file into an issue or comment. Quote only commands and error messages, after checking they hold nothing private. A hook blocks a post that holds an email address, a path on Masa's Mac or a key ([0040](../../../docs/adrs/0040-block-private-text-in-github-posts.md)). If it blocks you, rewrite the text; don't try to get around it.

## 6. Finish

Show Masa a list: each friction, and the issue you opened or commented on (with "repeated" where you added the label). Stop there.

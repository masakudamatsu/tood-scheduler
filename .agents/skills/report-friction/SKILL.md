---
name: report-friction
description: After a pull request is merged into main, review the sessions that made it and report what slowed the agent down as friction issues - a new issue the first time, or a comment and the friction-repeated label when the same friction was reported before. Use when Masa types /report-friction N or asks for a friction report on a merged pull request. Never use it on a pull request that isn't merged.
---

Masa has said yes to opening, commenting on, labelling and reopening `friction` issues, including adding a priority label. Don't ask him to confirm those steps. Don't change any file in the repo: this skill only writes on GitHub.

A friction is anything that cost time while making the pull request: a missing or unclear rule, a command that failed or needed several tries, a wrong guess about how a tool works, a check that failed for no good reason, a review comment that a rule could have caught, or a point where Masa had to correct the agent. Only friction that happens again gets fixed ([0052](../../../docs/adrs/0052-daily-friction-sweep.md)), so this skill's main job is to notice when a friction is a repeat.

## 1. Check the pull request is merged

`gh pr view <N> --json number,title,state,mergedAt,headRefName`. If `state` isn't `MERGED`, stop and tell Masa: friction is reported only after the merge, so the review rounds count too.

## 2. Collect what happened

From GitHub (works anywhere):

- The description, review comments and replies: `gh pr view <N> --json body,reviews,comments` and `gh api repos/masakudamatsu/tood-scheduler/pulls/<N>/comments`. The Testing section of the description, and the replies to reviews, name any test that was flaky and quote its error.
- Commits pushed after the first one, and why: `gh pr view <N> --json commits`.
- Failed or re-run checks: `gh run list --branch <headRefName> --json databaseId,conclusion,name,attempt,createdAt`.
- Flaky and failed tests on CI. A test that fails and then passes on its retry (a *flaky* test) leaves the run marked as passed, so read the log of **every** CI run on the branch, including those that passed: `gh run view <databaseId> --log | grep -n -E "flaky|failed"`, then read the lines around each match. Near the end, the log names each flaky or failed test, and prints its error above that. Report each one as friction with the test's name and the first lines of its error, as you would for a flaky test named in the description. If the run has a `test-traces` file to download (`gh run view <databaseId>` lists it under Artifacts), say so in the report: it holds the test's trace, for whoever fixes it ([0048](../../../docs/adrs/0048-keep-ci-traces-of-failed-tests.md)).

From the sessions on this computer. Claude Code saves each session as a `.jsonl` file, and each line records the git branch it ran on. The folder is under `~/.claude/projects/` (or `$CLAUDE_CONFIG_DIR/projects/` if that is set), named after the repo's full path with every character other than a letter or digit turned into `-`. So it differs for each person and each clone, and the command below works it out. Find every session for the pull request's branch, including `address-review` sessions and the one you're in:

```
sessions="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/projects/$(git rev-parse --show-toplevel | sed 's/[^A-Za-z0-9]/-/g')"
grep -l '"gitBranch":"<headRefName>"' "$sessions"/*.jsonl
```

A session started in a git worktree is saved under the worktree's path instead, so run the same command there too if you used one.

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
2. Add the `friction-repeated` label.
3. Add a priority label, so the daily friction sweep picks it up (the labels are listed in the `pick-issue` skill): `P1` if it cost a lot of time or blocked the work each time, `P2` for most frictions, `P3` if it cost only a few minutes. If the issue already has a priority label, keep it, or swap it for a higher one if this time cost more. An issue has only one priority label.
4. If it's closed, reopen it: `gh issue reopen <number>`.

**First time:**

1. Open an issue: `gh issue create --label friction --title "<the cause>" --body-file -`. `gh` can't fill in a form, so write the body with the headings of [.github/ISSUE_TEMPLATE/friction.yml](../../../.github/ISSUE_TEMPLATE/friction.yml).
2. Add no other label. A friction seen only once waits to see if it comes back.
3. The exception: if it put data at risk or broke a "Never do" rule in AGENTS.md, also add `P0`, so it gets fixed first without waiting for a repeat.

If nothing slowed you down, don't open or comment on any issue. Say so in your final message.

## Keep private things out

The repo is public, and session files can hold email addresses, paths on the computer, and anything pasted into a session. Describe each friction in your own words. Never copy text from a session file into an issue or comment. Quote only commands and error messages, after checking they hold nothing private. A hook blocks a post that holds an email address, a path on Masa's Mac or a key ([0045](../../../docs/adrs/0045-block-private-text-in-github-posts.md)). If it blocks you, rewrite the text; don't try to get around it.

## 6. Finish

If a friction put data at risk or broke a "Never do" rule in AGENTS.md, put it at the top of your message, so Masa sees it now, not only when an agent picks up the `P0` issue.

Then show Masa a list: each friction, and the issue you opened or commented on (with "repeated" and the priority where you added them). Stop there.

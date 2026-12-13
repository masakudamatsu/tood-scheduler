# 0050: Post a comment on the pull request for each later commit that updates it

- **Status:** accepted
- **Date:** 2026-12-14

## Context

The `work-on-issue` skill ends when the pull request is open, and `address-review` ends after one reply for the review it handles. But Masa often keeps talking with the agent in the same session, and that can lead to another commit on the pull request. The pull request then shows the new commit, but not the conversation behind it, so the reason for the change is lost.

On PR #126, a question about a test led to commit ea5fc33, which changed how the test tells the two servers apart. The reason was recorded only because Masa asked for a comment ([#127](https://github.com/masakudamatsu/tood-scheduler/issues/127)).

## Decision

After the main steps of `work-on-issue` or `address-review`, each later commit that updates the pull request is pushed, and the agent posts a comment on the pull request with `gh pr comment`. The comment gives the commit's short hash, what changed and why (as the conversation decided), and what was checked: the tests run, and any flaky test with its name and the first lines of its error ([0048](0048-keep-ci-traces-of-failed-tests.md)). It ends with the "Generated with Claude Code" line, like the skills' other posts. If the commit makes part of the description wrong, the agent updates the description too. The rule is a step in both skills ([0018](0018-rules-for-some-tasks-in-skills.md)).

We decided against:

- **Putting the reason only in the commit message.** The commit message says what changed, but the pull request page is where Masa reviews, and a comment can also say what was checked.
- **Updating only the description.** The description says what the pull request does as a whole. It doesn't show what changed when, or why.

## Consequences

- The pull request keeps the reason for every change, so Masa can review it, and `report-friction` can read it after the merge ([0044](0044-report-friction-after-the-merge.md)).
- A pull request with many small later commits gets many comments.
- Nothing checks that the agent posts the comment. It depends on the agent reading the skill's last step, even late in a long session.

**Revisit if:** later commits often go without a comment, or the comments get so many that they make the pull request hard to read.

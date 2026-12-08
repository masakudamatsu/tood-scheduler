import { test, expect } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// The hook that stops agents from posting private things to GitHub.
// Why: docs/adrs/0040-block-private-text-in-github-posts.md
// It needs no browser, so it runs once, not once per browser.
const HOOK = path.join(__dirname, "..", ".claude", "hooks", "block-private-text.mjs");

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "No browser needed");
});

// Runs the hook the way Claude Code does: the tool call as JSON on stdin.
// Exit code 2 means "blocked".
function runHook(command: string) {
  const input = JSON.stringify({ tool_name: "Bash", tool_input: { command } });
  return spawnSync(process.execPath, [HOOK], { input, encoding: "utf8" });
}

// Made-up values, in the shapes the hook must catch.
const fakeEmail = "someone" + "@" + "example.com";
const fakeHomePath = "/" + "Users/someone/projects/app";
const fakeGithubToken = "ghp_" + "a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8";
const fakeAnthropicKey = "sk-ant-" + "api03-abcdefghijklmnopqrstuvwxyz012345";
const fakeJwt =
  "eyJ" + "hbGciOiJIUzI1NiJ9.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.abcdefghijklmnop";
const fakeAgeKey = "AGE-SECRET-KEY-" + "1QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ";

test.describe("blocks a GitHub post that holds private text", () => {
  const cases: [string, string][] = [
    ["an email address", fakeEmail],
    ["a path on Masa's Mac", fakeHomePath],
    ["a GitHub token", fakeGithubToken],
    ["an Anthropic key", fakeAnthropicKey],
    ["a Supabase-style key", fakeJwt],
    ["an age secret key", fakeAgeKey],
  ];
  for (const [what, secret] of cases) {
    test(`with ${what}`, () => {
      const result = runHook(
        `gh issue comment 5 --body-file - <<'EOF'\nIt failed: ${secret}\nEOF`,
      );
      expect(result.status).toBe(2);
      // The agent is told why, so it can rewrite the text.
      expect(result.stderr).toContain(what.replace(/^an? /, ""));
    });
  }
});

test("checks every command that posts text", () => {
  const posts = [
    `gh issue create --title "x" --body "${fakeEmail}"`,
    `gh pr create --title "x" --body "${fakeEmail}"`,
    `gh pr comment 1 --body "${fakeEmail}"`,
    `gh pr edit 1 --body "${fakeEmail}"`,
    `gh issue edit 1 --body "${fakeEmail}"`,
    `gh api repos/o/r/issues/1/comments -f body="${fakeEmail}"`,
  ];
  for (const command of posts) {
    expect(runHook(command).status, command).toBe(2);
  }
});

test("reads the text of a --body-file", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "hook-test-"));
  const file = path.join(dir, "body.md");
  writeFileSync(file, `Seen in the log: ${fakeEmail}\n`);
  expect(runHook(`gh pr edit 1 --body-file "${file}"`).status).toBe(2);

  writeFileSync(file, "Nothing private here.\n");
  // The file's own path is not part of the post, so it doesn't count.
  expect(runHook(`gh pr edit 1 --body-file "${file}"`).status).toBe(0);
});

test("lets ordinary posts through", () => {
  const fine = [
    "gh pr create --title \"fix: x\" --body-file - <<'EOF'\nFixes #1\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)\nEOF",
    'gh pr comment 1 --body "Co-Authored-By: Claude <noreply@anthropic.com>"',
    'gh issue comment 1 --body "Install with npx kcd-skills@latest, or react@18.3.1"',
    'gh issue comment 1 --body "Clone git@github.com:masakudamatsu/tood-scheduler.git"',
  ];
  for (const command of fine) {
    expect(runHook(command).status, command).toBe(0);
  }
});

test("ignores commands that don't post to GitHub", () => {
  expect(runHook(`grep -r "${fakeEmail}" ${fakeHomePath}`).status).toBe(0);
  expect(runHook("gh issue view 5").status).toBe(0);
});

test("ignores a gh command that is only mentioned in text being written", () => {
  // Writing a doc that talks about `gh api` isn't a post.
  const writeDoc = `cat > notes.md <<'EOF'\nThe hook checks \`gh api\` and\ngh issue create too.\nSee ${fakeHomePath}\nEOF\nnpm run verify`;
  expect(runHook(writeDoc).status).toBe(0);
});

test("ignores the folder a command moves into with cd", () => {
  // The folder isn't posted, so it doesn't count.
  expect(runHook(`cd ${fakeHomePath} && gh pr comment 1 --body "Fixed"`).status).toBe(0);
  expect(runHook(`cd "${fakeHomePath}"; gh pr comment 1 --body "Fixed"`).status).toBe(0);
  // But the same path in the post still does.
  expect(
    runHook(`cd ${fakeHomePath} && gh pr comment 1 --body "Look in ${fakeHomePath}"`).status,
  ).toBe(2);
});

test("still checks a heredoc piped into a gh post", () => {
  const post = `cat <<'EOF' | gh issue comment 1 --body-file -\nFound ${fakeEmail}\nEOF`;
  expect(runHook(post).status).toBe(2);
  const chained = `cd app && gh pr comment 1 --body-file - <<'EOF'\n${fakeHomePath}\nEOF`;
  expect(runHook(chained).status).toBe(2);
});

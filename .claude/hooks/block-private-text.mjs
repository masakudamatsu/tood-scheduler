#!/usr/bin/env node
// Claude Code runs this before every Bash command (see .claude/settings.json).
// It blocks a `gh` command that would post private text to GitHub, where this
// public repo's issues and pull requests can be read by anyone.
// Why, and what it can't catch: docs/adrs/0040-block-private-text-in-github-posts.md
//
// Exit code 2 blocks the command, and Claude Code shows the agent what we
// print to stderr, so it can rewrite the text. Exit code 0 lets it run.

import { existsSync, readFileSync } from "node:fs";

// Each pattern names what it found, so the agent knows what to take out.
const PRIVATE = [
  { name: "email address", pattern: /[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[A-Za-z]{2,}/g },
  { name: "path on Masa's Mac", pattern: /\/Users\/[^/\s]+/g },
  { name: "GitHub token", pattern: /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{20,})/g },
  { name: "Anthropic key", pattern: /\bsk-ant-[\w-]{20,}/g },
  { name: "Supabase-style key", pattern: /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]+|\bsb_secret_\w+/g },
  { name: "age secret key", pattern: /AGE-SECRET-KEY-1\w+/g },
  { name: "private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
];

// Email-shaped text that isn't private.
const ALLOWED_EMAILS = [/noreply@/i, /^git@github\.com$/i];

// `gh` commands that post text to GitHub, where a command starts: at the
// beginning, or after a newline, `;`, `&`, `|` or `(`.
const POSTS =
  /(^|[\n;&|(])\s*gh\s+(issue\s+(create|comment|edit)|pr\s+(create|comment|edit|review)|api)\b/;

// The text inside heredocs (`<<'EOF'` ... `EOF`). It's checked for private
// text, but it isn't a command, so a `gh` mentioned in it doesn't count.
// The line that starts the heredoc is kept, because it can hold the command,
// as in `cat <<'EOF' | gh issue comment 1 --body-file -`.
const HEREDOC = /(<<-?\s*(['"]?)(\w+)\2[^\n]*)\n[\s\S]*?\n\s*\3\s*(?=\n|$)/g;

function postsToGitHub(command) {
  return POSTS.test(command.replace(HEREDOC, "$1"));
}

// Files whose text goes into the post: `--body-file <path>` (or `-F <path>`
// on gh issue/pr), `--input <path>` and `field=@path` on gh api.
const FILE_ARGS = [
  /(?:--body-file|-F)[\s=]+("[^"]+"|'[^']+'|\S+)/g,
  /--input[\s=]+("[^"]+"|'[^']+'|\S+)/g,
  /\w=@("[^"]+"|'[^']+'|\S+)/g,
];

function unquote(text) {
  return text.replace(/^["']|["']$/g, "");
}

// `cd <folder>` where a command starts. The folder isn't posted.
const CD = /(^|[\n;&|(])(\s*cd\s+)("[^"]+"|'[^']+'|[^\s;&|)]+)/g;

function textToCheck(command) {
  let text = command.replace(CD, "$1$2");
  const files = [];
  for (const pattern of FILE_ARGS) {
    for (const match of command.matchAll(pattern)) {
      const file = unquote(match[1]);
      if (file === "-" || !existsSync(file)) continue;
      files.push(readFileSync(file, "utf8"));
      // The path itself isn't posted, so don't check it.
      text = text.replace(match[1], "");
    }
  }
  return [text, ...files].join("\n");
}

function findPrivate(text) {
  const found = [];
  for (const { name, pattern } of PRIVATE) {
    const hits = [...text.matchAll(pattern)]
      .map((match) => match[0])
      .filter((hit) => name !== "email address" || !ALLOWED_EMAILS.some((ok) => ok.test(hit)));
    if (hits.length > 0) found.push(name);
  }
  return found;
}

let input = "";
for await (const chunk of process.stdin) input += chunk;

let command = "";
try {
  const call = JSON.parse(input);
  if (call.tool_name === "Bash") command = call.tool_input?.command ?? "";
} catch {
  process.exit(0);
}

if (!postsToGitHub(command)) process.exit(0);

const found = findPrivate(textToCheck(command));
if (found.length > 0) {
  console.error(
    `Blocked: this would post private text to GitHub (found: ${found.join(", ")}). ` +
      "This repo is public. Rewrite the text in your own words without it, then try again. " +
      "Don't quote session files, paths on Masa's Mac, email addresses or keys.",
  );
  process.exit(2);
}
process.exit(0);

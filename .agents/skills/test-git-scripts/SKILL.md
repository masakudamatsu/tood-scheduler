---
name: test-git-scripts
description: How to safely test a script or GitHub workflow step that changes git itself - one that runs git config or git commit, or adds branches or remotes, such as the steps in .github/workflows/update-skills.yml. Use before running one to try it out.
---

Test it in a separate `git clone`, outside this repo. Never test it in a `git worktree`: a worktree shares its settings, branches and remotes with the real repo, so whatever the script does there changes the real repo too. A test once set the git user name to a bot's this way, and Masa's next commit came out under the bot's name.

1. In the real repo, save the output of `git config --local --list`, `git branch`, `git remote -v` and `git log -1`, to compare with later.
2. Clone the repo into a temporary folder outside it. A clone has only committed changes, so copy over any file you haven't committed yet. In the clone, run `git remote remove origin`, so the script can't push to the real repo. If the script needs a remote, make an empty one with `git init --bare` in the temporary folder and add that.
3. If the test takes several steps, write them as a script that starts with `set -e`, and `cd` into the clone at the top. Then a failed step stops the test. In a long line of commands joined with `&&` and `;`, the ones after a `;` still run when the `cd` fails, and they run in the real repo.
4. Afterwards, run the commands from step 1 again in the real repo and check that nothing changed. If something did, tell Masa before you fix it.

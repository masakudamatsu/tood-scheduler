<!--
Fill in every part. The hints in these comments don't show on the pull request.
A script reads the "Door:" and "Risk tier:" lines, so keep each one on its own line,
starting with those words, followed by one of the words the hint gives.
-->

## Intent

<!-- What this pull request does, in one or two sentences. Link the issue it closes. -->

Fixes #

## Why

<!-- The problem or request behind it. -->

## Door

Door:

<!--
two-way: easy to undo, by reverting the pull request.
one-way: hard to undo, for example it changes saved data or the database, sign-in, or something people or other code rely on. A one-way door always needs Masa.
-->

## Risk tier

Risk tier:

<!--
low, medium or high, from docs/risk-tiers.md. Add one line on why.
When you're unsure between two tiers, pick the higher one.
-->

## Cleanup

<!-- none, needed (link the follow-up issue), or done. -->

## Testing

<!--
What you ran and what happened, with proof: at least `npm run verify`.
Name any new or changed tests. If a test now expects something different, say why.
How to check: steps a reviewer can try in the app to see it working.
Say what you couldn't check.
-->

## Database

<!--
"No database change." Or, if supabase/schema.sql changed:
"Run supabase/schema.sql again in Supabase's SQL Editor before merging."
-->

## Recap

<!--
What changed, as a short list, in terms of what the user sees where possible.
Touches: the building blocks from docs/primitives.md this changes, and for each one whether it uses it as it is, changes how it works, or adds a new one.
-->

# Playback queue: full replacement for autoplay

Fictional complete snapshot, 2026-04-11. Project: `playback`.

`queue-autoplay` is the only flag being replaced. Production is its only
environment in scope for the new inventory; drop the old staging block.
Targeting is off in production. Its off variation and default rule both
serve `false`. There are no prerequisites, individual targets, or custom rules.

For comparison, use the same `demo-listener` with `user.plan=plus`.

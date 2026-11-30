# Playback queue: initial snapshot

Fictional complete snapshot, 2026-04-10. Project: `playback`.

For every block below: targeting is on, the off variation and default are
`false`, and there are no prerequisites. The listed customizations are exhaustive.

| Flag | Environment | Individual targets | Custom rules |
|---|---|---|---|
| `queue-autoplay` | `production` | `user.key` is `demo-listener` → `true` | `user.plan` is `plus` → `true` |
| `queue-autoplay` | `staging` | None | `user.plan` is `qa` → `true` |
| `queue-loop` | `production` | `user.key` is `demo-listener` → `true` | None |
| `queue-loop` | `staging` | None | `user.plan` is `qa` → `true` |

For comparisons in production, use `demo-listener` with `user.plan=plus`.

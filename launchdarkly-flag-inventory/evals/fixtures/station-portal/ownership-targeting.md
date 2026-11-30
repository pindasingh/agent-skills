# Station status ownership and targeting

Fictional production snapshot, 2026-04-05. Project: `station-portal`.
Assume the SDK is initialized and the flags are available to it. All
three have targeting on, no prerequisites or individual targets, and an
off variation and default rule of `false`.

| Flag | Rule 1 | Serves |
|---|---|---|
| `station-status-card` | `user.community` is `pine` | `true` |
| `station-status-caption` | `user.community` is `pine` | `true` |
| `station-status-history` | `user.community` is `pine` AND `user.role` is `staff` | `true` |

The caption is part of the card: it should appear whenever the card is
shown and isn't independently controlled by product. History is a
separate feature: it should be enabled only for Pine staff and its
audience must be adjustable independently of the card. These are the
intended requirements for production. Settings for other environments
weren't supplied.

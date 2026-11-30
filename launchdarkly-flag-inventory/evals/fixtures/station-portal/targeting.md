# Station portal targeting and intent

Fictional production snapshot, 2026-04-05. Project: `station-portal`.
Assume the SDK is initialized and all three flags are available to it.
Every rule uses a `user` context. Each visitor has one community, one
role, and one group.

All three flags have targeting on, no prerequisites or individual targets,
and an off variation and default rule of `false`.

| Flag | Rule 1 | Serves |
|---|---|---|
| `station-workspace` | `user.community` is `pine` | `true` |
| `station-notes` | `user.role` is in `[member, staff]` | `true` |
| `station-notes-export` | `user.group` is `exporters` | `true` |

## Audiences to compare

| Audience | User key | Community | Role | Group |
|---|---|---|---|---|
| Notes reader | `notes-reader` | `pine` | `member` | `standard` |
| Station guide | `station-guide` | `pine` | `staff` | `exporters` |
| Archive guide | `archive-guide` | `cedar` | `staff` | `exporters` |
| Catalog visitor | `catalog-visitor` | `pine` | `visitor` | `exporters` |
| External exporter | `external-exporter` | `cedar` | `visitor` | `exporters` |
| Outside visitor | `outside-visitor` | `cedar` | `visitor` | `standard` |

## Documented intent

- In the workspace, notes readers should see notes without export. Station guides
  should see all three features. No exceptions to the parent-off rule are
  approved on this path.
- The standalone export route is intentionally available to the exporters group,
  including users who cannot access the workspace or see its notes.

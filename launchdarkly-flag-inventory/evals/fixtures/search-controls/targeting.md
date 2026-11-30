# Search Controls production targeting

Fictional production snapshot, 2026-04-06. Project: `search-controls`.
The React SDK is initialized and all five flags are available. Each uses
the `user` context. All flags have targeting on, a default rule of `true`,
an off variation of `false`, and no prerequisites or custom rules.

| Flag | Individual target served `false` |
|---|---|
| `search-controls` | `shared-off-user` |
| `search-filter-controls` | `filters-off-user` |
| `search-radius-picker` | `shared-off-user` |
| `search-save-controls` | None |
| `save-search-button` | `shared-off-user` |

| Case | User key | Code revision |
|---|---|---|
| Normal behavior | `demo-user` | Original |
| Filter branch off | `filters-off-user` | Original |
| Shared parent off | `shared-off-user` | Original |
| Save resets radius | `demo-user` | With `save-resets-radius.patch` applied |

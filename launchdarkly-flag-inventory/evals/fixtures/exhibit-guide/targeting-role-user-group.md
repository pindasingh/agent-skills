# Exhibit guide targeting: role, user, and group

Fictional production snapshot, 2026-04-04. Project: `exhibit-guide`.
All conditions refer to the same `user` context. `role` and `group` are
custom attributes, and `key` is the individual visitor's key.

## `exhibit-guide-panel`

- Targeting is on. The off variation and default rule both serve `false`.
- No prerequisites.
- Individual target: `user.key` is `guide-held` → `false`.
- Rule 1: `user.role` is `curator` → `true`.

## `exhibit-guide-captions`

- Targeting is on. The off variation and default rule both serve `false`.
- No prerequisites.
- Individual target: `user.key` is `guide-preview` → `true`.
- Rule 1: `user.group` is `audio-team` → `true`.

## Visitor scenarios

Assume the React SDK is initialized and both flags are available to it.

| User key | Role | Group |
|---|---|---|
| `guide-regular` | `curator` | `catalog` |
| `guide-regular` | `member` | `audio-team` |
| `guide-regular` | `curator` | `audio-team` |
| `guide-preview` | `curator` | `visitors` |
| `guide-held` | `curator` | `audio-team` |
| `guide-regular` | `guest` | `visitors` |

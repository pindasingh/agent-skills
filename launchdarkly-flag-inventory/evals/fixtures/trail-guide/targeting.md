# Trail guide targeting

Fictional snapshot, 2026-04-03. Project `trail-guide`, flag `trail-map-detail`.
The two string variations are `basic` and `terrain`.

## Environment: production

- Targeting is on; off variation: `basic`.
- No prerequisites.
- Individual target: `user` key `synthetic-hiker` receives `terrain`.
- Rule 1: `organization.membership` is in `club` or `federation` **and**
  `user.deviceClass` is `handheld`. Serve `terrain`.
- Rule 2: Context is in the `field-reviewers` segment. Roll out `terrain` to
  25% and `basic` to 75%, bucketed by `user.key`. The segment definition
  isn't included in this snapshot.
- Default rule: `basic`.

## Environment: staging

- Targeting is on; off variation: `basic`.
- No prerequisites, individual targets, or custom rules.
- Default rule: `terrain`.

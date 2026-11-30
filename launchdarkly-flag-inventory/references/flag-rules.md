# Flag review rules

## One responsibility, one owner

Assign a UI flag one independently changeable behavior and one owning component. A component naturally hiding everything it contains is one gate. A wrapper that reads the SDK on a component's behalf is not an additional owner. Several flags can be at the same level if they control different behavior.

**Responsibility conflict:** Two flags control the same or overlapping behavior. Cite the two decisions or writes and the behavior they share. Report code-level overlap even if the current targeting doesn't let both controls act for the same user; describe simultaneous exposure only when the supplied configuration supports it. Matching values, shared ancestry, and components reading the same data don't establish a conflict. For example, changing the active search radius and saving a copy of the query are separate responsibilities. Changing the active radius from both controls is a conflict.

## Directional rule: parent → child

The child's enabled audience must be a subset of its immediate parent's enabled audience on that code path. Resolve each flag for the same case. Check paths separately when a component has multiple entry points.

| Parent | Child | Finding |
|---|---|---|
| On | On | Overlap; no rule violation. Call it intended only if the supplied evidence says so. |
| On | Off | Narrower child targeting; no rule violation. |
| Off | Off | No rule violation. |
| Off | On | **Rule violation.** Name the direct link, the first blocking ancestor, and the effect on the app. |
| Unknown | Any | Don't infer a violation without evidence of both values. |

The first blocker and the failing direct link can differ: `A=off, B=off, C=on` fails `B → C`, while `A` first blocks the path. A hidden child can be configured on even when it never mounts or reads its flag. An on flag in a sibling branch isn't a child of the blocked branch. A warranted standalone use doesn't remove a violation on the nested path.

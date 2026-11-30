# Report format

Use this order for discovery, refresh, targeting, overlap reviews, and ownership reviews:

1. **Scope:** Use one short `**Scope:**` line above the grid. Name the screen or repositories, environment when known, and whether tests were included. Use the case labels for individual users or configurations. Put commit metadata, assumptions, and limitations in Findings; don't let them delay the grid.
2. **Flag status grid:** One row per supplied or requested case and one column per exact flag key in scope. Keep columns in parent-before-child order and place each branch together. Prefix child headers with `↳`, repeating it for deeper levels. Don't infer hierarchy when it isn't supported by code. Where paths or SDK bindings differ, use separate rows and name the path or project/environment in the case label. A key read by different clients can have a different status for the same user. Use `—` where a flag isn't used on that path. If the grid is too wide, group it by surface under the same heading and retain the same case labels. For a code-only scan, use one row labeled `Targeting not supplied` and mark the variation cells `? Unknown`. For environment settings without a requested user, use an environment row and show a variation only where it can be determined without a user context. Don't invent user profiles to fill the grid.
3. **Findings:** Reference the case, exact flag keys, and evidence. Use **Rule violation** for a broken parent → child link and **Responsibility conflict** for overlapping behavior. For each finding, explain the effect on users, the first blocker if there is one, and any cleanup recommendation. Include relevant uses, changes, removals, and unknowns that affect the requested decision. Leave passing cases in the grid; don't restate them in Findings (for example, “NL users see captions”) or add boilerplate such as “No violations found in checked cases.” For targeting-only requests, list relevant customizations with environment, match, and variation or rollout. End with the inventory files written, updated, or unchanged.

Use these cell labels; the words carry the meaning if colors aren't visible:

- 🟢 **ON** — configured to serve `true` for this case.
- ⚪ **OFF** — configured to serve `false` for this case.
- 🟠 **ON · blocked** — would serve `true`, but a verified ancestor prevents this component from being reached. This cell is not itself a verdict: report which direct link failed in Findings.
- `? Unknown` — the variation can't be determined. If it's known to be on but ancestor reachability is unknown, keep `ON` and explain the uncertainty in Findings.

For non-Boolean flags, show the actual variation rather than calling it on or off without a code-defined enablement condition. An environment's targeting switch, an SDK fallback, and the configured variation for a specific case are different values. Don't turn one into another in the grid. Keep rule names, precedence, and code evidence in Findings so the grid stays scannable.

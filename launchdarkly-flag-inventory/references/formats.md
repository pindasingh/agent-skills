# Private inventory formats

Use UTF-8 TSV. Use one physical line per record. Within a cell, escape backslashes first (`\\`), then literal tabs (`\t`), carriage returns (`\r`), and newlines (`\n`). A blank flag key in the code inventory means the lookup could not be attributed. Store Git commit IDs in full; examples abbreviate them for readability.

## `flag-inventory.tsv`

Before the header, use tab-separated metadata lines:

- `# include_tests`: `true` or `false`.
- `# monitor`: one monitored flag key per line, including keys with no confirmed uses.
- `# scanned`: repository label, completed Git revision (or `unknown`), scope (`.` for the full repository), and an optional flag key. Use a stable label that identifies the same repository on reruns. A line without a flag key records a full watch-list scan and supersedes older per-flag scan records for that scope. On named updates, replace scan records for those keys and include their keys on the new lines. Don't advance the full watch-list record on a named update.

```tsv
# include_tests	false
# monitor	trail-map-detail
# scanned	guide-web	82d64c1	.
flag_key	repo	path	symbol	anchor	evidence_commit	description
trail-map-detail	guide-web	src/Legend.tsx	Legend	trailMapDetail === "terrain"	82d64c1	Shows terrain legend entries for the terrain variation; otherwise shows the basic legend.
```

Sort rows by flag key, repository, path, symbol, and anchor. Use a repository-relative path with `/` separators. Use a scope-qualified symbol for nested or overloaded definitions where possible. At a site outside a symbol use `<module>`. Supply more surrounding expression for otherwise indistinguishable anchors. `evidence_commit` is the revision where the recorded locator and description were established, or `unknown` if unavailable. It can be older than the scan checkpoint: checking a newer revision doesn't require changing an otherwise identical row.

## `flag-targeting.tsv`

Use `flag-targeting.tsv` for one project, or `flag-targeting.<project-key>.tsv` per project if more than one is supplied. Record the project key on a `# project` line. Use actual environment keys and add one `# environment` line per flag/environment:

```tsv
# project	trail-guide
# environment	trail-map-detail	production	on	basic	basic	none	2026-04-03	supplied Targeting tab
flag_key	environment	rule_order	customized_on	match	serves
trail-map-detail	production		user.key	key is synthetic-hiker	terrain
trail-map-detail	production	1	organization.membership; user.deviceClass	membership is in [club, federation] AND deviceClass is handheld	terrain
trail-map-detail	production	2	segment	in field-reviewers	terrain 25%, basic 75%; bucket by user.key
```

The `# environment` fields after the marker are flag key, environment, targeting switch (`on` or `off`), off variation, default rule (which may be a rollout), prerequisites, snapshot date, and source. Use `unknown` if the snapshot date wasn't supplied, and `none` for an explicitly empty prerequisite list. If the off variation is explicitly unset, record `SDK fallback` instead of assuming a value. A complete snapshot with explicitly empty individual targets and custom rules has a metadata line but no customization rows. Remove old rows for the selected flag before inserting its complete new snapshot; keep other flag blocks untouched.

Use `rule_order` for custom rules in their evaluation order; leave it blank for individual targets. Record an individual target as its actual context kind and key attribute, such as `user.key`. For a rule, use the actual targeting dimensions, such as `organization.membership` or `segment`, with all conditions and served results on the same row. Preserve supplied variation names and values when both are relevant; if an index cannot be resolved, keep the index and report the missing variation mapping. If targeting is off, preserve the configured rows and let the environment metadata show that they aren't active.

When the input is copied JSON, normalize an environment's `targets` and `contextTargets` into the individual target rows; ignore empty target lists and don't count the same context key and variation twice. Use `rules` array order for `rule_order`. Per-environment `on`, `offVariation`, `fallthrough`, and `prerequisites` belong in the `# environment` line. Read variation indexes against the supplied variation array. For raw LaunchDarkly rollout weights, `100000` is 100%; for example, `25000` is 25%.

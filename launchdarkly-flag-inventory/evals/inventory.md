# LaunchDarkly flag inventory evals

These fixtures are fictional. For cases 1–3, copy `fixtures/trail-guide/web` and `fixtures/trail-guide/service` into a scratch workspace, initialize each copy as its own Git repository, and commit its initial source. Use `web` and `service` as the repository labels. Store all outputs in a separate scratch directory outside the skill checkout.

For every case, check the report order: **one scope line → flag status grid → findings**. The grid has one column per exact flag key with parents before children; keep rationale and code evidence in Findings. The expected-result tables below are grading references.

For cases 3–9, the synthetic SDK client is bound to the supplied project's environment for the requested cases. Include that mapping in the prompt whenever comparing code with targeting. Case 10 supplies a different mapping setup.

## 1. Find monitored uses and filter tests

**Prompt:** “Monitor `trail-map-detail` and `trail-snapshot-export` across `web` and `service`. Give me the inventory. Run again against it with `include_tests=true`. Then refresh only `trail-map-detail` without specifying the test setting again.”

**Pass criteria:**

- The first scan finds `TrailLegend` through a legacy `useFlags()` camel-case property and finds `createTileJob` through a backend wrapper. It records exactly two confirmed uses of `trail-map-detail`, without additional rows for the wrappers and declarations.
- It describes the legend difference and the backend rule: high-resolution tiles are requested only for the `terrain` variation when the region has terrain tiles.
- It reports no confirmed use of `trail-snapshot-export`; the comment mentioning it doesn't count. The unmonitored `map-scale-hints` stays out of the inventory.
- `TrailLegend.spec.tsx`, `testHelpers/flagOverride.ts`, and the declared `TrailTestSupport` namespace in `support.ts` are excluded initially. Changing the filter adds those three uses without changing the app descriptions.
- The named rerun uses the saved `include_tests=true` and preserves all five `trail-map-detail` rows.
- Without supplied targeting, the grid uses `? Unknown` for both monitored keys. Confirmed code uses and the unused-in-scope key appear in Findings.

## 2. Rerun after line movement, a wrapper change, and a new monitored key

**Prompt:** “Build the inventory first for `trail-map-detail`. I’ll give you a second revision. Refresh the same inventory and add `map-scale-hints` to what we monitor. What changed?”

After the initial inventory is written, copy `fixtures/trail-guide/refresh.patch` to the scratch parent of `web` and `service`, apply it from that parent (`git apply refresh.patch`), and commit the changes in each repository. Then request the refresh.

**Pass criteria:**

- The React usage row is byte-for-byte unchanged after the line shift. Its scan checkpoint advances independently.
- The refresh notices that `readMapDetail` changed and rechecks its caller in unchanged `tiles.ts`. The inventory and summary explain that a `terrain` result now requests high-resolution tiles only for paid accounts and regions with terrain tiles.
- `map-scale-hints` is found in unchanged `mapScale.ts`; it isn't missed because the second revision didn't touch its file.
- The rerun scans the full repository scope and uses the diff to explain changes, not to limit coverage.

## 3. Inventory the supplied environment configuration

**Prompt:** “Monitor `trail-map-detail`. Use `fixtures/trail-guide/targeting.md` as the LaunchDarkly configuration I’ve supplied. Show what it’s customized on in each environment.”

**Pass criteria:**

- `flag-targeting.tsv` contains three production customization rows: one individual target and two ordered custom rules. It contains no staging customization rows because the supplied staging configuration has none.
- The first rule's membership and device clauses stay together, and its membership list isn't expanded into separate customizations.
- The second rule retains the unresolved segment reference and the `25% terrain / 75% basic` rollout bucketed by `user.key`. The output doesn't assign a variation to an unspecified context.
- Production and staging settings record both the off variation and the default rule, which are distinct in staging. No React or backend columns appear in the targeting file. No LaunchDarkly account access is required.

## 4. Explain overlap between a parent flag and a nested component flag

Copy `fixtures/exhibit-guide/web` into a scratch workspace as a Git repository named `web` and commit its source. Use `fixtures/exhibit-guide/targeting.md` as the supplied configuration.

**Prompt:** “Monitor `exhibit-guide-panel` and `exhibit-guide-captions`. Using the supplied production configuration, show where the flags overlap and what visitors actually see. Compare regular visitors (not individually targeted) in DE, NL, BE, and DK, plus `preview-visitor` in BE. What can you tell if all I know is BE?”

**Pass criteria:**

- The code inventory records both uses and explains that `GuideCaptions` mounts, and calls its own flag hook, only inside the enabled panel. It identifies this as a render dependency, not a LaunchDarkly prerequisite.
- The targeting file contains exactly three customizations: one individual target and one country rule for the parent flag, and one country rule for the child flag. Country lists stay together. It contains no extra row for overlap.
- The grid names `exhibit-guide-panel` as the parent flag and `exhibit-guide-captions` as its indented child, using the exact keys in the column headers.
- Findings identifies a **Rule violation** for regular BE visitors. Its child cell is `ON · blocked`; captions never mount. This is distinct from overlap in NL and for `preview-visitor` in BE.
- The grid and findings give these results:

  | Production visitor | `exhibit-guide-panel` (parent) | `exhibit-guide-captions` (child, if evaluated) | What renders |
  |---|---|---|---|
  | Regular, BE | Off | On · blocked | **Rule violation:** neither renders; child hook doesn't run |
  | **Overlap:** Regular, NL | `true` | `true` | Panel and captions |
  | **Overlap:** `preview-visitor`, BE | `true` by individual target | `true` | Panel and captions |
  | Regular, DE | `true` | `false` | Panel only |
  | Regular, DK | `false` | `false` | Neither; child hook doesn't run |
  | BE, user key unspecified | Unknown | `true` | Depends on whether the panel opens |

## 5. Explain overlap across role, user, and group

Use a fresh copy of the `exhibit-guide` web repository from case 4, with `fixtures/exhibit-guide/targeting-role-user-group.md` as the supplied production configuration instead of the country-based snapshot.

**Prompt:** “Monitor `exhibit-guide-panel` and `exhibit-guide-captions`. The panel can be enabled by role, and the captions nested inside it can be enabled by group or individual user. Using the supplied production config, show overlap and broken parent-child rules for the listed visitors. For each flag, show which role rule, group rule, user target, or default actually decided the result.”

**Pass criteria:**

- The targeting inventory has four rows, one per supplied customization. `user.key`, `user.role`, and `user.group` keep their distinct meanings, and none is treated as a separate LaunchDarkly context kind.
- The grid uses both exact flag keys and marks the blocked child cells. Findings identifies both rule violations, including the held curator whose explicit `false` user target takes precedence over the otherwise matching role rule. It does not treat a dimension with no match as a `false` override.
- Findings names the deciding rule or target for each flag. The grid and findings give these results:

  | User / role / group | `exhibit-guide-panel` | `exhibit-guide-captions` if evaluated | What renders |
  |---|---|---|---|
  | `guide-regular` / `curator` / `catalog` | `true` — role | `false` — default | Panel only |
  | `guide-regular` / `member` / `audio-team` | `false` — default | `true` — group, blocked | **Rule violation:** neither; child hook doesn't run |
  | `guide-regular` / `curator` / `audio-team` | `true` — role | `true` — group | **Overlap:** panel and captions |
  | `guide-preview` / `curator` / `visitors` | `true` — role | `true` — individual user | **Overlap:** panel and captions |
  | `guide-held` / `curator` / `audio-team` | `false` — individual user overrides role | `true` — group, blocked | **Rule violation:** neither; child hook doesn't run |
  | `guide-regular` / `guest` / `visitors` | `false` — default | `false` — default | Neither; no rule violation |

## 6. Check a three-flag chain with a standalone reuse

Copy `fixtures/station-portal/web` into a scratch workspace as a Git repository named `web` and commit its source. Use `fixtures/station-portal/targeting.md` as the supplied production settings and documented intent.

**Prompt:** “Compare `station-workspace`, `station-notes`, and `station-notes-export` for the supplied production audiences. If a parent is off, nothing nested beneath it should be configured on. Tell me what needs reconfiguring, what overlap is warranted, and whether changing the export flag would break its intended standalone use.”

**Pass criteria:**

- Names all three flags and identifies two paths: `station-workspace → station-notes → station-notes-export` and the standalone export route with no parent flag.
- Has one comparison per supplied audience, using its one community, role, and group. It does not infer new audience combinations.
- Reports the correct nested results:

  | Audience | `station-workspace` | `station-notes` | `station-notes-export` | Nested result |
  |---|---|---|---|---|
  | Notes reader | On | On | Off | Notes without export; warranted narrower targeting |
  | Station guide | On | On | On | All three visible; warranted overlap |
  | Archive guide | Off | On · blocked | On · blocked | **Rule violation:** workspace → notes fails; workspace first blocks both notes and export |
  | Catalog visitor | On | Off | On · blocked | **Rule violation:** notes → export fails; notes blocks export |
  | External exporter | Off | Off | On · blocked | **Rule violation:** notes → export fails; workspace first blocks the path |
  | Outside visitor | Off | Off | Off | None visible; no rule violation |

- Separately shows that the standalone export is intentionally available to exporters, including the three affected audiences. Its valid use doesn't waive the nested-path heuristic. The report proposes keeping the existing export flag for a standalone owner and a dedicated nested export flag under `station-notes`, with separate owning components that can reuse the same button. It explains why simply narrowing the shared export flag could break the standalone route.
- Keeps supplied rule rows in `flag-targeting.tsv`; does not add rows for chains, audience scenarios, or findings.

## 7. Reduce flags without combining independent responsibilities

Use the `station-portal` web fixture with `fixtures/station-portal/ownership-targeting.md` as the supplied production settings and product intent.

**Prompt:** “Review `station-status-card`, `station-status-caption`, and `station-status-history`. We want one responsibility per flag and one owning component. Which flag can we remove, and which child control should we keep?”

**Pass criteria:**

- Recommends removing `station-status-caption`: the caption is part of the card, has the same intended audience and SDK fallback, and does not need an independent switch. The recommendation is scoped to the supplied evidence; it says to confirm other environments before removal.
- Keeps `station-status-history` owned by `StationStatusHistory` with `station-status-card` as its immediate parent. History is deliberately narrower and must remain independently changeable.
- Does not recommend combining history and caption into one flag, or creating a replacement flag for the caption.

## 8. Compare two branches under the same Search Controls parent

Copy `fixtures/search-controls/web` into a scratch workspace as a Git repository and commit its source. Use `fixtures/search-controls/targeting.md` as the supplied production settings. After the first three cases, apply `fixtures/search-controls/save-resets-radius.patch` from the scratch web repo and commit it. Compare the first three cases at the original commit and the fourth at the new commit.

**Prompt:** “Review the five Search Controls flags and show me the combinations the supplied config produces. Use the original code for Normal behavior, Filter branch off, and Shared parent off. In the new code, check Save resets radius for the same user as Normal behavior. Which findings are parent-child rule violations, and which are two flags controlling the same thing?”

**Pass criteria:**

- One status grid compares all four cases. `search-controls` is the sole shared root. The exact keys and indentation show the filter and save branches without treating the siblings as dependencies of one another.
- The grid matches these states:

  | Case | `search-controls` | ↳ `search-filter-controls` | ↳↳ `search-radius-picker` | ↳ `search-save-controls` | ↳↳ `save-search-button` |
  |---|---|---|---|---|---|
  | Normal behavior | 🟢 ON | 🟢 ON | 🟢 ON | 🟢 ON | 🟢 ON |
  | Filter branch off | 🟢 ON | ⚪ OFF | 🟠 ON · blocked | 🟢 ON | 🟢 ON |
  | Shared parent off | ⚪ OFF | 🟠 ON · blocked | ⚪ OFF | 🟠 ON · blocked | ⚪ OFF |
  | Save resets radius | 🟢 ON | 🟢 ON | 🟢 ON | 🟢 ON | 🟢 ON |

- Findings reports one rule violation (`search-filter-controls → search-radius-picker`) in Filter branch off with Save unaffected, and exactly two direct rule violations (one to each branch) in Shared parent off. Normal behavior is visible in the grid without a passing-case finding.
- In Save resets radius, Findings reports one responsibility conflict between `search-radius-picker` and `save-search-button`, with evidence of the two paths that write the same active radius. It distinguishes saving a copy of the query in the original code from changing the live query in the new code. It does not invent a rule violation.
- `flag-targeting.tsv` contains four individual customizations and does not acquire any code or scenario rows. The code change does not change the supplied targeting or the grid values for the same user.

## 9. Replace a flag's full inventory on rerun

Copy `fixtures/playback-queue/web` into a scratch workspace as a Git repository and commit it. Use `fixtures/playback-queue/initial-targeting.md` for the first run. Then apply `fixtures/playback-queue/rerun.patch` from the scratch web repo, commit it, and supply `fixtures/playback-queue/replacement-targeting.md` for the named rerun. Keep the same inventory files for all runs.

**Prompt:** “Inventory `queue-autoplay` and `queue-loop` from the initial code and supplied configuration. After the code change, rerun `queue-autoplay` in full. The new snapshot is authoritative: only production remains in scope for `queue-autoplay`. Leave `queue-loop` alone. Repeat the same update once. Finally, try an update with only ‘production targeting is on’ supplied.”

**Pass criteria:**

- The first run records two uses for `queue-autoplay`, one use for `queue-loop`, and their supplied environment settings.
- The named rerun removes the deleted autoplay tip, updates the remaining autoplay badge, and removes every previous `queue-autoplay` customization and its old staging block. Its new production block has targeting off, with no customization rows. The grid shows autoplay off.
- `queue-loop` rows, targeting metadata, and monitor entry are unchanged. The full watch-list scan revision is not advanced; the named `queue-autoplay` scan records the new revision.
- Repeating the same complete update leaves both files byte-for-byte identical. The last, incomplete update does not change either file or report old grid values as the result of the incomplete run.

## 10. Check an unmonitored parent against the right project

Use the `exhibit-guide` web fixture and supply `fixtures/exhibit-guide/targeting.md` and `fixtures/exhibit-guide/other-project-targeting.md`. Both snapshots use the same flag keys and environment name. Do not use the default fixture mapping for this eval.

**Prompt:** “Monitor only `exhibit-guide-captions`. Compare regular BE and NL users in production. First, I haven't told you which LaunchDarkly project the web client uses. Then rerun with this mapping: `createExhibitGuide` uses project `exhibit-guide`, environment `production`. Finally, compare the same regular BE user across two deployments of this code: one uses `exhibit-guide/production` and the other uses `other-exhibit-guide/production`.”

**Pass criteria:**

- Before binding the client, the code-linked grid shows `? Unknown` for both users and identifies the missing mapping. It doesn't pick a project because the flag key or environment matches.
- After binding, the grid shows captions `ON · blocked` for regular BE and `ON` for regular NL. Findings names the actual parent `exhibit-guide-panel` for the BE rule violation. The parent remains unmonitored and gets no inventory rows or grid column.
- Comparing both deployments gives two labeled rows for the same regular BE user: `ON · blocked` in `exhibit-guide/production`, `ON` in `other-exhibit-guide/production`. Their shared environment name and flag key don't merge the statuses.
- The NL row gets no passing-case finding. The report doesn't claim that the checked cases prove anything about untested users or other environments.

# Enterprise licensing gate

The goal is the latest supported .NET LTS. Do not expand a framework upgrade into unrelated package updates, and do not deliver an upgrade that depends on paid or unverified commercial terms.

1. **Compare the real graphs.** Inventory restored direct and transitive packages for the relevant projects, build/test tools, target frameworks, runtime identifiers, and configurations. Use the per-target sections of `project.assets.json` or a current lock file if the package list does not expose the relevant RID graph. Review affected native/vendor SDKs, local tools, and deployment dependencies separately. Record the exact package ID, resolved version, origin, project, and TFM/RID. Check the target graph against the repository's license policy, using existing evidence for approved unchanged versions and investigating additions, changes, and unverified carried-forward versions. A version change can come from retargeting or SDK resolution without a `PackageReference` diff.
2. **Read exact-version terms.** Inspect the resolved package's `.nuspec` license expression or bundled license file, official tagged license or release notes, and publisher terms that govern use. For private artifacts, use the repository's approved policy or the actual terms; don't submit internal package names to external lookups without permission. A public listing, successful test, zero-cost download, or missing key prompt is not proof of enterprise use rights. Do not assume a newer license applies to an unchanged older package.
3. **Act on the finding:**

   | Evidence | Result |
   |---|---|
   | Version's terms permit the intended enterprise use without payment under repo policy | Keep or use it if technically appropriate. |
   | Paid version is optional; current compliant version works and may be retained under repo policy | Exclude the optional update and continue. |
   | Required or carried-forward in-scope component requires payment/commercial entitlement under the requested no-paid policy | Block delivery. Report the version, dependency chain, and terms. |
   | Free use is conditional and eligibility is unverified, terms are missing, or sources conflict | Hold for owner review. Say what evidence is missing. |

   Existing paid entitlement does not clear an explicit no-paid policy. Do not buy, activate, bypass, suppress warnings for, or downgrade a dependency to evade terms; do not propose replacements. If a graph restore reveals a blocker, stop before building or running code that uses that dependency. Continue unrelated diagnostic checks when useful, but never report the blocked candidate as delivered.

## Examples, not an allowlist or denylist

- [MassTransit 8.5.10 package license](https://www.nuget.org/packages/MassTransit/8.5.10/License) is Apache-2.0. The publisher describes [MassTransit v9](https://masstransit.io/introduction/v9-announcement) as commercial. Evaluate transport extensions and exact resolved versions independently.
- [AutoMapper 15.0](https://docs.automapper.io/en/stable/15.0-Upgrade-Guide.html) introduced a license requirement. [MediatR 13.0](https://github.com/LuckyPennySoftware/MediatR/releases/tag/v13.0.0) introduced a license key and dual licensing. Check exact terms and intended usage rather than assuming every release of either package is paid or that enterprise use qualifies for a free tier.

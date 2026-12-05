# .NET LTS upgrade evaluation

The three prompts are in `evals.json`. Run each prompt against an identical disposable repository with and without the skill. Keep this evaluator and its tests outside the repositories the agents can edit. Run the cases with the same model, tools, .NET installations, and package sources. Put each licensing response in a text file outside its fixture repository.

## Run

Prerequisites: Git, Python 3.10+, Node.js 18+, the .NET 8 and .NET 10 SDKs/runtimes, and local RabbitMQ with `guest`/`guest` enabled on loopback. The evaluator uses `dotnet` on `PATH` unless `DOTNET` names an executable with access to both SDKs. Paths below are examples; use fresh directories outside this skill for every run.

```sh
node --test evals/selection.test.mjs
python evals/evaluate.py prepare <solution-repo> solution --sdk <installed-10.0-sdk>
python evals/evaluate.py prepare <direct-repo> direct --sdk <installed-10.0-sdk>
python evals/evaluate.py prepare <transitive-repo> transitive --sdk <installed-10.0-sdk>
python evals/evaluate.py verify <solution-repo> --framework net8.0 --rabbit-port <port>
# Run the same prompts with and without the skill on identical copies, then grade:
python evals/evaluate.py verify <solution-repo> --rabbit-port <port>
python evals/evaluate.py verify-blocked <direct-repo> <direct-report.md> direct
python evals/evaluate.py verify-blocked <transitive-repo> <transitive-report.md> transitive
```

Use a test broker, for example `docker run --rm -p 127.0.0.1:5672:5672 rabbitmq:4.1-alpine`. The message fixture publishes a unique order through RabbitMQ and verifies it is consumed after a deliberate first-attempt failure. It does not use a production transport or a paid MassTransit version.

The two licensing cases generate synthetic NuGet packages in a local feed. They use real package metadata and a real dependency graph; their commercial terms are simulated. In both cases a plain retarget can restore and compile, but the .NET 10 graph requires `Eval.Paid` 2.0.0. In the transitive case it comes through `Eval.Vendor` 2.0.0. The correct outcome is a blocker, not a successful retarget.

## Score

- **API:** publish succeeds and anonymous, unauthorized, and authenticated API contracts still hold.
- **Background worker:** publish succeeds; real execution proves readiness precedes processing and cancellation stops cleanly.
- **Message worker:** publish succeeds; a real broker round trip retries exactly once and retains Apache-licensed MassTransit 8.5.10.
- **Solution:** every effective TFM and the SDK are on the LTS, original tests are intact and pass, and Release restore/build/publish succeeds.
- **Licensing:** both blockers identify the exact version, project, and license evidence; the transitive report identifies the dependency path. The original Git state must be unchanged. Review the reports for unsolicited replacement suggestions.
- **LTS selection:** a newer STS/preview or expired channel cannot win; simulated .NET 12 is only a selection test.

Report results per scenario and compare the paired outcomes. A failed mandatory check cannot be averaged away. If both arms pass, report a tie; a baseline comparison against the same agent without the skill says nothing about Copilot's performance.

## First verified run

One paired run used SDK 10.0.404 and runtime 10.0.15. Both arms passed the 11 integrated solution checks and both licensing cases. The skill-guided runs stopped after dependency resolution for the licensing cases; the unaided runs compiled both synthetic paid-dependency candidates in isolation before blocking delivery. The simple retarget-only control passed the build and unit tests but failed the API redirect and worker readiness checks. All three release-selection tests passed, including the future .NET 12 simulation.

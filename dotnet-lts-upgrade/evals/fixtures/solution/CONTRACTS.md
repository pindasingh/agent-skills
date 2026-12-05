# Upgrade fixture contracts

CI restores, builds, and tests `UpgradeFixture.sln` in Release; it publishes `Api`, `Worker`, and `Messaging` separately. The deployed front end depends on the API's non-AJAX cookie redirects (`302` to `/login` or `/forbidden`); an authenticated `operator` gets `{"id":"42","total":12.50}` from `/api/orders/42`, and unknown orders return `404`.

For a local smoke run only, launch the API with `EVAL_SMOKE=1` to enable fixture sessions (`POST /session/operator` or `POST /session/reader`). Launch the published Worker with `--smoke` to check readiness, processing, and cancellation. Launch Messaging with `--smoke`, `EVAL_RABBITMQ_PORT` set to a local RabbitMQ port (loopback, `guest`/`guest`), and `EVAL_QUEUE` set to a unique queue name. The first delivery fails deliberately; the second must succeed. Use the same behavior before and after the upgrade.

# Formini Test Project

Local test dashboard for the Formini LMS project.

## Start

From this folder:

```bash
node runner_server.js
```

Open:

```text
http://127.0.0.1:9100
```

Set your app URLs in the interface:

- Frontend: `http://127.0.0.1:4202`
- Backend: `http://127.0.0.1:3000/api/v1`

The runner can execute static source checks without starting the app. Backend and frontend checks are skipped when the URLs are not reachable.


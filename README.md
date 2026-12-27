# shiftguard-frontend

The screens of ShiftGuard, in React. ShiftGuard shows frontline workers their shifts and hours in one place, alerts them to overtime and short rest, and gives them a private way to ask for support.

This is a training project with made-up data. It is not an official Bupa product, and it is not for real medical or emergency use.

ShiftGuard has three services, each in its own repo:

| Repo | What it is |
|---|---|
| **shiftguard-frontend** (this one) | The screens, in React |
| [shiftguard-backend](../shiftguard-backend) | The main application, in Java and Spring Boot, and its PostgreSQL database |
| [shiftguard-guidance](../shiftguard-guidance) | Fixed answers to wellbeing questions, in Python and FastAPI |

The links work when the three repos are next to each other in one folder.

## What this service does

It shows the pages for employees, managers and admins, checks forms before sending them, and shows the alerts that the backend works out. It hides what a role cannot use, but the backend is what really refuses it.

The "I need help now" button on the Guidance page shows the emergency numbers without calling any other service.

## What it talks to

Only `shiftguard-backend`, through `/api`. It never calls `shiftguard-guidance` or the database.

In development, the browser calls the Vite server on port 5173, and Vite passes everything under `/api` on to the backend. If the backend is not running, the pages open and show a friendly error.

## What you need

- Node 22.22 or newer. Check with `node -v`.

Port 5173 must be free.

## Set up, once

Open a terminal in this folder, `shiftguard-frontend`, and run every command in this file from here.

```bash
cp .env.example .env
```

On Windows, use `copy` instead of `cp`. The values in `.env` are ready to use:

| Setting | What it is |
|---|---|
| `APP_TIME_ZONE` | Decides which day is today. Use the same value in `shiftguard-backend`. |
| `BACKEND_URL` | Where the backend runs. The default is `http://127.0.0.1:8080`. Only the development server uses it. |

**Never put a secret in this file.** `APP_TIME_ZONE` ends up in the browser, where everyone can read it.

Install the packages. A warning about `fsevents` is harmless.

```bash
npm install
```

## Run

Start the backend first, as in the README of `shiftguard-backend`. "Run the whole app" there has the steps for all three services. Then start the frontend, and leave this terminal open:

```bash
npm run dev
```

Open <http://localhost:5173> and sign in. The "Demo accounts" buttons under the form fill it in for you. They appear only on this development server, never in a build. The demo users are listed in the README of `shiftguard-backend`.

A refresh keeps you signed in. Closing the tab signs you out, and so does a token older than 8 hours.

After a change in `.env`, stop the frontend and start it again.

## Test

The tests, the build and the linter need no other service.

```bash
npm test
```

```bash
npm run build
```

```bash
npm run lint
```

## Stop

Press Ctrl+C in the terminal of the frontend.

## Pull request workflow

This needs the repo to be on GitHub. Nobody commits straight to `main`.

1. Get the latest `main`, and make a branch with a short name for the change:

```bash
git switch main && git pull
```

```bash
git switch -c feature/short-name
```

2. Make one small change, with its test. Run `npm test`, `npm run build` and `npm run lint`.
3. Commit, and push the branch:

```bash
git push -u origin feature/short-name
```

4. Open a pull request into `main` on GitHub. Say what changed, why, and how you tested it.
5. A teammate reviews it. Fix the comments on the same branch.
6. Merge it when it is approved and the tests pass, and delete the branch.

If a change needs more than one repo, open one pull request in each, link them to each other, and merge them in this order: `shiftguard-guidance`, `shiftguard-backend`, `shiftguard-frontend`. Some texts and limits have a copy in another repo. A comment at each copy names the other repo to change too.

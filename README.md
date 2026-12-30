# Sandook

A *sandook* is the trunk in which a family keeps its important papers.

Store important documents and share them through links that expire.

**Live: https://document-vault-inp6.onrender.com** Choose "Try demo" to look around without an account. Free hosting
sleeps when nobody visits, so the first page can take about a minute.

People often send marksheets, rent agreements and ID papers as chat attachments, where the files stay forever.
Here you send a link instead. It stops working after a date you choose, or after a number of downloads you choose.
You can see when it was used, and cancel it at any time.

![Landing page](.github/images/landing.png)

| Home | Link history | What the receiver sees |
|---|---|---|
| ![Home page](.github/images/home.png) | ![History of a link](.github/images/history.png) | ![Page of a protected link](.github/images/share.png) |

## What it does

- Upload PDF, JPG and PNG files up to 10 MB. Search, filter, preview, rename and delete them.
- Share a document through a link with an end date, a download limit and an optional password.
- See the history of each link: opened, downloaded, wrong password. Cancel a link at any time.
- Try everything in a demo with made-up documents, without an account. Each visitor gets a private copy for 2 hours.
- Sign in with Google. Delete your account with all its files whenever you want.
- Works on phones, in light and dark mode, and respects reduced motion.

## How it is built

```mermaid
flowchart LR
  B[Browser<br>React] -->|/api| S[NestJS server]
  S -->|users, links, history| P[(PostgreSQL)]
  S -->|files| F[(Private S3 bucket<br>or a local folder)]
  S -->|sign-in| G[Google]
```

One container serves the website and the API. Browsers never talk to the file storage: every download goes through
the server, after all checks.

TypeScript, NestJS, Prisma, PostgreSQL, React, Vite, Tailwind CSS, Jest, Playwright, Docker, GitHub Actions.

## Decisions worth a look

**One download means one download.** If 50 people click at the same moment, exactly one gets the file. A single
conditional update decides:

```sql
UPDATE share_links SET downloads_used = downloads_used + 1
WHERE id = $1 AND cancelled_at IS NULL AND expires_at > now() AND downloads_used < max_downloads
```

PostgreSQL locks the row, so the other 49 requests check the condition again after the first one finishes, and fail.
A [test](server/test/share-links.test.ts) sends 50 requests at once to a real PostgreSQL database.

**Wrong passwords are counted before they are checked.** Otherwise, many guesses sent together would all be checked
before the lock begins. After 5 wrong attempts the link locks for 15 minutes.

**No scheduled jobs.** Free hosting sleeps, so a timer may never run. Links are checked at the moment of use, and old
demos are removed when a new one starts.

**Somebody else's document does not exist.** The signed-in user's id is part of every query, so another user's item
returns 404 instead of revealing that it is there.

**Only hashes are stored.** Link and session tokens are random and saved as SHA-256 hashes. Link passwords use Argon2.

## Run it on your computer

You need Node.js 24 and Docker.

1. Copy `.env.example` to `.env` and fill in the database values. The Google values are optional: without them you can
   still use the demo.
2. Run:

```
npm install
npm run db:start
npm run db:migrate
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm test` | Server tests on a real PostgreSQL database |
| `npm run docker:start` | The whole app in one container on http://localhost:8080 |
| `npm run test:e2e` | A browser goes through the main journey in that container |
| `npm run lint` | Checks the code style |

## Known limits

- Files are private, but they are **not** end-to-end encrypted: the server is able to read them.
- A link cannot take back a file that somebody has already downloaded.
- The file type is checked from the file's contents. That is not a virus scan.
- A download that breaks off halfway still counts, because the server cannot know what arrived.
- Anyone who has a protected link can lock it for 15 minutes by typing wrong passwords.

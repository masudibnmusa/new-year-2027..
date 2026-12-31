# Happy New Year 2027

A wish site built with React, Tailwind CSS and Node.js (Express).

- Countdown to midnight in the visitor's own timezone; "2027" fills with light over the last 24 hours
- Fireworks, denser after midnight. Tap the sky to launch one
- Personal wish links (the names and message stay in the URL hash and never reach the server)
- A shared wish wall, stored in `data/wishes.json` locally and in Upstash Redis on Vercel

## Develop

    npm install
    npm run dev

Open http://localhost:5173. The API runs on port 3001.

## Deploy to Vercel

1. Import this repository at https://vercel.com/new. `vercel.json` has the build settings.
2. In the project's Storage tab, create an Upstash Redis database and connect it to the project. Keep the default variable names.
3. Redeploy so the site picks up the database settings.

`api/wishes.js` handles the wish wall there. Without a database the rest of the site still works. To remove a wish, delete its entry from the `wishes` list in the Upstash console.

## Run on your own server

    npm run build
    npm start

Express serves the site and the API at http://localhost:3001.

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default 3001) |
| `DATA_FILE` | Where wishes are saved. Use a persistent disk when hosting |
| `TRUST_PROXY` | Number of proxies in front of the app, usually `1` on a host |

The wall is public and unmoderated. On your own server, remove a wish like this: stop the server, delete its entry from the data file, and start it again.

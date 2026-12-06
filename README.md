# webdev-server

Node.js, Express, and Mongoose HTTP server for the Kambaz application (CS4550, Assignment A6).

## Scripts

- `npm run dev` starts the server with nodemon on port 4000
- `npm start` starts the server with tsx, using `PORT` when it is set
- `npm run seed` imports the JSON files in `Kambaz/Database` into any empty collection of the database named by `DATABASE_CONNECTION_STRING`

## Environment

Copy `.env.example` to `.env` and fill in the values. Never commit `.env`.

- `DATABASE_CONNECTION_STRING` MongoDB URI that ends with `/kambaz`
- `CLIENT_URL` origin of the Next.js client, comma separated if more than one
- `SERVER_URL` host of this server without `https://`
- `SERVER_ENV` `development` locally, `production` on Render
- `SESSION_SECRET` long random phrase

## Render

- Build command: `npm install`
- Start command: `npm start`
- Branch: `a6`

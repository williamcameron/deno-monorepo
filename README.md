# The Common Room

A small, old-school forum built with Deno workspaces, React and Vite. Visitors
can browse topics anonymously; the demo account can start topics and post
replies.

```sh
deno install
deno task dev
```

Visit http://127.0.0.1:8000. Log in with **admin** / **password** to post.
`deno task dev` builds the frontend and starts the server; run it again after
changing frontend code. Posts are stored in `forum-data.json` in the project
root and survive server restarts. The initial sample topics are used until the
first post is saved. Sessions are held in memory and end when the server
restarts.

This is a local demonstration, not a production authentication system. It has a
single shared, hard-coded account, no registration, and no password management.
The server listens on localhost only.

```sh
deno task build    # build website into website/dist
deno task check    # TypeScript checks
deno task lint     # Deno lint
deno task test     # Deno tests
deno fmt --check   # formatting check
```

The workspace contains `website` (UI), `server` (HTTP API and static files),
`forum` (shared forum types and seed data), and `simple-login` (demo login). npm
dependencies are in `package.json` and resolved versions in `deno.lock`.

# Deno workspace example

A React and Vite website consumes the `@scope/simple-login` workspace package.
Install Deno 2, then run:

```sh
deno install
deno task dev
```

Open http://localhost:5173. The demo credentials are `admin` / `password`.
Authentication is client-side demo state only; it is not suitable for protecting
real accounts or data.

```sh
deno task build    # production build in website/dist
deno task preview  # serve the production build locally
deno task check    # TypeScript checks
deno task lint     # Deno lint
deno task test     # Deno tests
deno fmt --check   # formatting check
```

The root `deno.json` defines the workspace and tasks. The login package declares
its name and exports in `simple-login/deno.json`; Vite resolves that workspace
import through the alias in `website/vite.config.ts`. npm dependencies are
listed in `package.json`, and `deno.lock` records resolved versions. Deno
automatically manages `node_modules` for Vite.

See the
[Deno workspace documentation](https://docs.deno.com/runtime/fundamentals/workspaces/).

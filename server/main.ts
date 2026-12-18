import { extname, join, resolve } from "node:path";
import { login } from "@scope/simple-login";
import { makePost, seedThreads, type Thread } from "@scope/forum";

const dataPath = Deno.env.get("FORUM_DATA") ?? "./forum-data.json";
let threads: Thread[];
try {
  threads = JSON.parse(await Deno.readTextFile(dataPath));
} catch (error) {
  if (!(error instanceof Deno.errors.NotFound)) throw error;
  threads = structuredClone(seedThreads);
}
const sessions = new Set<string>();
let saveQueue = Promise.resolve();
function save() {
  const snapshot = JSON.stringify(threads, null, 2);
  saveQueue = saveQueue.then(() => Deno.writeTextFile(dataPath, snapshot));
  return saveQueue;
}
const json = (value: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(value, { status, headers });
const error = (message: string, status: number) =>
  json({ error: message }, status);
function signedIn(request: Request) {
  const token = request.headers.get("cookie")?.split("; ").find((part) =>
    part.startsWith("forum_session=")
  )?.slice(14);
  return !!token && sessions.has(token);
}
Deno.serve({
  port: Number(Deno.env.get("PORT") ?? 8000),
  hostname: "127.0.0.1",
}, async (request) => {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    if (
      request.method !== "GET" && request.headers.get("origin") !== url.origin
    ) return error("Invalid origin", 403);
    if (url.pathname === "/api/session" && request.method === "GET") {
      return json({ user: signedIn(request) ? "admin" : null });
    }
    if (url.pathname === "/api/threads" && request.method === "GET") {
      return json(threads);
    }
    if (request.method !== "POST") return error("Not found", 404);
    if (url.pathname === "/api/logout") {
      const token = request.headers.get("cookie")?.split("; ").find((part) =>
        part.startsWith("forum_session=")
      )?.slice(14);
      if (token) sessions.delete(token);
      return json({ ok: true }, 200, {
        "Set-Cookie":
          "forum_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0",
      });
    }
    let input: Record<string, unknown>;
    try {
      input = await request.json();
      if (!input || typeof input !== "object") throw new Error();
    } catch {
      return error("Invalid request", 400);
    }
    if (url.pathname === "/api/login") {
      if (
        typeof input.username !== "string" ||
        typeof input.password !== "string" ||
        !login(input.username, input.password)
      ) return error("Invalid username or password.", 401);
      const token = crypto.randomUUID();
      sessions.add(token);
      return json({ user: "admin" }, 200, {
        "Set-Cookie":
          `forum_session=${token}; HttpOnly; SameSite=Strict; Path=/`,
      });
    }
    if (!signedIn(request)) return error("Please log in to post.", 401);
    if (
      typeof input.body !== "string" || !input.body.trim() ||
      input.body.length > 10000
    ) return error("Please enter a message (up to 10,000 characters).", 400);
    if (url.pathname === "/api/threads") {
      if (
        typeof input.title !== "string" || !input.title.trim() ||
        input.title.length > 120
      ) return error("Please enter a subject (up to 120 characters).", 400);
      const thread = {
        id: crypto.randomUUID(),
        title: input.title.trim(),
        posts: [makePost("admin", input.body)],
      };
      threads.unshift(thread);
      await save();
      return json(thread, 201);
    }
    const match = url.pathname.match(/^\/api\/threads\/([^/]+)\/posts$/);
    const thread = threads.find((item) => item.id === match?.[1]);
    if (!thread) return error("Thread not found.", 404);
    thread.posts.push(makePost("admin", input.body));
    await save();
    return json(thread, 201);
  }
  if (request.method !== "GET") {
    return new Response("Not found", { status: 404 });
  }
  const root = resolve("website/dist");
  const path = resolve(
    join(
      root,
      decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname),
    ),
  );
  if (!path.startsWith(root + "/")) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const file = await Deno.readFile(path);
    const types: Record<string, string> = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript",
      ".css": "text/css",
      ".svg": "image/svg+xml",
    };
    return new Response(file, {
      headers: {
        "Content-Type": types[extname(path)] ?? "application/octet-stream",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
});

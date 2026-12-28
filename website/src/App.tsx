import { useEffect, useState } from "react";
import type { Thread } from "@scope/forum";
import "./App.css";

type View = "board" | "thread" | "login" | "new";
const date = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
async function api<T>(url: string, data?: unknown): Promise<T> {
  const response = await fetch(
    url,
    data === undefined ? {} : {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong.");
  return result as T;
}
export default function App() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [user, setUser] = useState<string | null>(null);
  const [view, setView] = useState<View>("board");
  const [selected, setSelected] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [postLoginView, setPostLoginView] = useState<"new" | "thread" | null>(
    null,
  );
  const thread = threads.find((item) => item.id === selected);
  async function refresh() {
    setThreads(await api<Thread[]>("/api/threads"));
  }
  useEffect(() => {
    Promise.all([
      api<Thread[]>("/api/threads"),
      api<{ user: string | null }>("/api/session"),
    ]).then(([items, session]) => {
      setThreads(items);
      setUser(session.user);
    }).catch((e: Error) => setMessage(e.message)).finally(() =>
      setLoading(false)
    );
  }, []);
  function go(next: View) {
    setMessage("");
    setView(next);
  }
  function loginFor(next: "new" | "thread") {
    setPostLoginView(next);
    go("login");
  }
  function open(item: Thread) {
    setSelected(item.id);
    go("thread");
  }
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page">
      <div className="topline">
        <span>AN INDEPENDENT CORNER OF THE INTERNET</span>
        <span>EST. MMXXIV &nbsp; • &nbsp; ALL ARE WELCOME</span>
      </div>
      <header className="masthead">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <div>
            <div className="brand-title">
              the common room<span>.</span>
            </div>
            <div className="tagline">
              GOOD CONVERSATION NEVER GOES OUT OF STYLE
            </div>
          </div>
        </div>
        <div className="header-note">
          A little place to<br />
          <strong>talk about everything.</strong>
        </div>
      </header>
      <nav className="nav">
        <button type="button" onClick={() => go("board")}>BOARD INDEX</button>
        <span className="nav-spacer" />
        <span className="nav-user">
          {user ? `Signed in as ${user}` : "You are browsing as a guest"}
        </span>
        {user
          ? (
            <button
              type="button"
              onClick={() =>
                run(async () => {
                  await api("/api/logout", {});
                  setUser(null);
                  setPostLoginView(null);
                  go("board");
                })}
            >
              LOG OUT
            </button>
          )
          : (
            <button
              type="button"
              onClick={() => {
                setPostLoginView(null);
                go("login");
              }}
            >
              LOG IN
            </button>
          )}
      </nav>
      <main>
        <div className="breadcrumbs">
          <button type="button" onClick={() => go("board")}>BOARD INDEX</button>
          <span>›</span>
          <button type="button" onClick={() => go("board")}>
            THE COMMON ROOM
          </button>
          {view !== "board" && (
            <>
              <span>›</span>
              <b>
                {view === "thread"
                  ? "TOPIC"
                  : view === "login"
                  ? "LOG IN"
                  : "NEW TOPIC"}
              </b>
            </>
          )}
        </div>
        {message && <div className="notice" role="alert">{message}</div>}
        {loading ? <div className="panel empty">Loading the board...</div> : (
          <>
            {view === "board" && (
              <>
                <div className="intro">
                  <div>
                    <div className="eyebrow">THE COMMUNITY FORUM</div>
                    <h1>Make yourself at home.</h1>
                    <p>
                      A place for good company, interesting ideas, and the
                      occasional tangent.
                    </p>
                  </div>
                  <div className="intro-mark">
                    ✳<small>
                      GOOD PEOPLE<br />GOOD CONVERSATION
                    </small>
                  </div>
                </div>
                <div className="section-heading">
                  <div>
                    <div className="eyebrow">YOU ARE HERE / THE FORUM</div>
                    <h2>
                      General discussion <span>({threads.length})</span>
                    </h2>
                    <p>Pull up a chair and join the conversation.</p>
                  </div>
                  <button
                    className="primary"
                    type="button"
                    onClick={() =>
                      user ? go("new") : loginFor("new")}
                  >
                    + &nbsp; NEW TOPIC
                  </button>
                </div>
                <div className="forum-table">
                  <div className="table-head">
                    <span>TOPICS</span>
                    <span>REPLIES</span>
                    <span>LAST POST</span>
                  </div>
                  {threads.length === 0 && (
                    <div className="empty">
                      No topics yet. Start the conversation!
                    </div>
                  )}
                  {threads.map((item) => {
                    const last = item.posts[item.posts.length - 1];
                    return (
                      <div className="topic-row" key={item.id}>
                        <div className="topic-main">
                          <div className="topic-icon">▤</div>
                          <div>
                            <button
                              className="topic-link"
                              type="button"
                              onClick={() => open(item)}
                            >
                              {item.title}
                            </button>
                            <div className="meta">
                              Started by <b>{item.posts[0].author}</b>{" "}
                              &nbsp;·&nbsp; {date(item.posts[0].createdAt)}
                            </div>
                          </div>
                        </div>
                        <div className="reply-count">
                          {item.posts.length - 1}
                          <small>replies</small>
                        </div>
                        <div className="last-post">
                          {date(last.createdAt)}
                          <br />
                          <span>
                            by <b>{last.author}</b>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="table-foot">
                  <span>✳ &nbsp; END OF TOPICS</span>
                  <span>{threads.length} TOPICS IN THIS FORUM</span>
                </div>
              </>
            )}
            {view === "login" && (
              <section className="form-section">
                <div className="eyebrow">MEMBER ACCESS</div>
                <h1>Welcome back.</h1>
                <p>Log in to start a topic or join the conversation.</p>
                <form
                  className="form-panel"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(async () => {
                      const result = await api<{ user: string }>("/api/login", {
                        username,
                        password,
                      });
                      setUser(result.user);
                      setPassword("");
                      const destination = postLoginView;
                      setPostLoginView(null);
                      go(destination ?? "board");
                    });
                  }}
                >
                  <div className="panel-title">LOG IN TO YOUR ACCOUNT</div>
                  <div className="form-content">
                    <label>
                      Username<input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        autoComplete="username"
                      />
                    </label>
                    <label>
                      Password<input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                      />
                    </label>
                    <button type="submit" className="primary" disabled={busy}>
                      LOG IN &nbsp; →
                    </button>
                    <p className="hint">
                      Demo account: <b>admin</b> / <b>password</b>
                    </p>
                  </div>
                </form>
              </section>
            )}
            {view === "new" && (
              <section className="form-section">
                <div className="eyebrow">GENERAL DISCUSSION</div>
                <h1>Start a new topic.</h1>
                <p>Have something on your mind? Share it with the room.</p>
                <form
                  className="form-panel"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(async () => {
                      const item = await api<Thread>("/api/threads", {
                        title,
                        body,
                      });
                      await refresh();
                      setTitle("");
                      setBody("");
                      open(item);
                    });
                  }}
                >
                  <div className="panel-title">POST A NEW TOPIC</div>
                  <div className="form-content">
                    <label>
                      Subject<input
                        value={title}
                        maxLength={120}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Message<textarea
                        value={body}
                        maxLength={10000}
                        onChange={(e) => setBody(e.target.value)}
                        required
                        rows={8}
                      />
                    </label>
                    <button type="submit" className="primary" disabled={busy}>
                      POST TOPIC &nbsp; →
                    </button>
                  </div>
                </form>
              </section>
            )}
            {view === "thread" && thread && (
              <>
                <div className="section-heading thread-heading">
                  <div>
                    <div className="eyebrow">GENERAL DISCUSSION / TOPIC</div>
                    <h1>{thread.title}</h1>
                    <p>
                      Started by {thread.posts[0].author} &nbsp;·&nbsp;{" "}
                      {date(thread.posts[0].createdAt)}
                    </p>
                  </div>
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => go("board")}
                  >
                    ← &nbsp; ALL TOPICS
                  </button>
                </div>
                <div className="panel-title">
                  THE CONVERSATION{" "}
                  <span>
                    {thread.posts.length}{" "}
                    {thread.posts.length === 1 ? "POST" : "POSTS"}
                  </span>
                </div>
                {thread.posts.map((post, i) => (
                  <article className="post" key={post.id}>
                    <div className="post-user">
                      <div className="avatar">
                        {post.author.slice(0, 1).toUpperCase()}
                      </div>
                      <strong>{post.author}</strong>
                      <small>
                        {post.author === "admin" ? "Administrator" : "Member"}
                      </small>
                      <span>✳ ✳ ✳</span>
                    </div>
                    <div className="post-content">
                      <div className="post-meta">
                        POSTED: {date(post.createdAt)} <span>#{i + 1}</span>
                      </div>
                      <p>{post.body}</p>
                    </div>
                  </article>
                ))}
                {user
                  ? (
                    <form
                      className="form-panel reply"
                      onSubmit={(e) => {
                        e.preventDefault();
                        run(async () => {
                          await api(`/api/threads/${thread.id}/posts`, {
                            body,
                          });
                          await refresh();
                          setBody("");
                        });
                      }}
                    >
                      <div className="panel-title">POST A REPLY</div>
                      <div className="form-content">
                        <label>
                          Your message<textarea
                            rows={5}
                            value={body}
                            maxLength={10000}
                            onChange={(e) => setBody(e.target.value)}
                            required
                          />
                        </label>
                        <button
                          type="submit"
                          className="primary"
                          disabled={busy}
                        >
                          POST REPLY &nbsp; →
                        </button>
                      </div>
                    </form>
                  )
                  : (
                    <div className="guest-note">
                      Want to join the conversation?{" "}
                      <button
                        type="button"
                        onClick={() => loginFor("thread")}
                      >
                        Log in to reply →
                      </button>
                    </div>
                  )}
              </>
            )}
          </>
        )}
      </main>
      <footer>
        <div>
          <strong>
            the common room<span>.</span>
          </strong>
          <p>A little place for the things that matter.</p>
        </div>
        <div className="footer-right">
          POWERED BY GOOD CONVERSATION<br />© THE COMMON ROOM
        </div>
      </footer>
      <div className="bottomline">
        MADE FOR PEOPLE, NOT ALGORITHMS. &nbsp; ✳ &nbsp; TAKE YOUR TIME HERE.
      </div>
    </div>
  );
}

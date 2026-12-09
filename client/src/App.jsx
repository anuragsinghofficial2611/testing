import { useEffect, useState } from "react";

const API = {
  status: "/auth/x/status",
  disconnect: "/auth/x/disconnect",
  publish: "/auth/x/post"
};

export default function App() {
  const [connection, setConnection] = useState({ loading: true, connected: false, user: null });
  const [postText, setPostText] = useState("");
  const [message, setMessage] = useState({ text: "", error: false });
  const [publishing, setPublishing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  async function refreshStatus() {
    try {
      const response = await fetch(API.status);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to check account status.");
      setConnection({ loading: false, connected: data.connected, user: data.user });
    } catch (error) {
      setConnection({ loading: false, connected: false, user: null });
      setMessage({ text: error.message, error: true });
    }
  }

  useEffect(() => {
    refreshStatus();

    const params = new URLSearchParams(window.location.search);
    if (params.get("connected") === "1") {
      setMessage({ text: "Your X account is connected.", error: false });
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  async function handlePublish(event) {
    event.preventDefault();
    const text = postText.trim();
    if (!text) {
      setMessage({ text: "Write something before publishing.", error: true });
      return;
    }

    setPublishing(true);
    setMessage({ text: "", error: false });
    try {
      const response = await fetch(API.publish, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish your post.");

      setMessage({ text: `Post published successfully. Post ID: ${data.post?.id || "created"}`, error: false });
      setPostText("");
    } catch (error) {
      setMessage({ text: error.message, error: true });
    } finally {
      setPublishing(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    try {
      const response = await fetch(API.disconnect, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not disconnect account.");
      setMessage({ text: "X account disconnected from this session.", error: false });
      await refreshStatus();
    } catch (error) {
      setMessage({ text: error.message, error: true });
    } finally {
      setDisconnecting(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="X OAuth home">
          <span className="brand-mark">𝕏</span>
          <span>OAuth Console</span>
        </a>
        <span className="topbar-label">DEVELOPER DEMO</span>
      </header>

      <section className="hero">
        <p className="eyebrow">AUTHORIZATION CODE FLOW · PKCE</p>
        <h1>Connect your account.<br /><span>Publish with confidence.</span></h1>
        <p className="hero-copy">
          Authorize this application to publish posts through your X account.
          Your access tokens stay on the server.
        </p>
      </section>

      <section className="dashboard">
        <article className="card account-card">
          <div className="card-heading">
            <div>
              <p className="section-label">ACCOUNT</p>
              <h2>Connection</h2>
            </div>
            <span className={`status-pill ${connection.connected ? "is-connected" : ""}`}>
              <span className="status-dot" />
              {connection.loading ? "Checking" : connection.connected ? "Connected" : "Not connected"}
            </span>
          </div>

          {connection.connected ? (
            <div className="profile-row">
              <div className="avatar">{(connection.user?.username || "X").slice(0, 1).toUpperCase()}</div>
              <div className="profile-details">
                <strong>@{connection.user?.username || "X user"}</strong>
                <span>Authorized X account</span>
              </div>
            </div>
          ) : (
            <p className="card-description">
              No X account is connected to this browser session. Connect to enable publishing.
            </p>
          )}

          <div className="button-row">
            <a className="button button-primary" href="/auth/x">
              <span className="x-symbol">𝕏</span>
              {connection.connected ? "Reconnect account" : "Connect with X"}
            </a>
            <button className="button button-quiet" onClick={handleDisconnect} disabled={!connection.connected || disconnecting}>
              {disconnecting ? "Disconnecting…" : "Disconnect"}
            </button>
          </div>
        </article>

        <article className="card composer-card">
          <div className="card-heading">
            <div>
              <p className="section-label">COMPOSER</p>
              <h2>Create a post</h2>
            </div>
            <span className="character-count">{postText.length}/280</span>
          </div>
          <form onSubmit={handlePublish}>
            <label className="sr-only" htmlFor="post-content">Post content</label>
            <textarea
              id="post-content"
              value={postText}
              onChange={(event) => setPostText(event.target.value)}
              maxLength={280}
              placeholder="What's happening?"
              rows={5}
            />
            <div className="composer-footer">
              <span className="helper-text">Your post will be published publicly.</span>
              <button className="button button-primary publish-button" type="submit" disabled={publishing || !connection.connected}>
                {publishing ? "Publishing…" : "Publish post"}
                {!publishing && <span aria-hidden="true">↗</span>}
              </button>
            </div>
          </form>
          {!connection.connected && (
            <p className="inline-hint">Connect your X account before publishing.</p>
          )}
        </article>
      </section>

      {message.text && (
        <div className={`notice ${message.error ? "notice-error" : "notice-success"}`} role="status">
          <span>{message.error ? "!" : "✓"}</span>
          {message.text}
        </div>
      )}

      <footer className="footer">
        <span>OAuth 2.0 + PKCE</span>
        <span>Demo application · Keep credentials private</span>
      </footer>
    </main>
  );
}

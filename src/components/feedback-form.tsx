"use client";

import { useState, useTransition, type FormEvent } from "react";

export function FeedbackForm({ slug }: { slug: string }) {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setDone(false);

    startTransition(async () => {
      try {
        const response = await fetch(`/api/documents/${slug}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ authorName, authorEmail, body }),
        });
        const payload = (await response.json()) as { error?: string };
        if (!response.ok) {
          setError(payload.error || "Could not send feedback");
          return;
        }
        setBody("");
        setDone(true);
      } catch {
        setError("Network error");
      }
    });
  }

  return (
    <section className="panel feedback-panel" id="feedback">
      <div className="panel-head">
        <h2>Leave feedback</h2>
        <p>Tell the owner what you think about this proposal.</p>
      </div>

      <form className="upload-form" onSubmit={onSubmit}>
        <label>
          Name (optional)
          <input
            name="authorName"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Alex"
            maxLength={120}
          />
        </label>
        <label>
          Email (optional)
          <input
            name="authorEmail"
            type="email"
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            placeholder="alex@example.com"
            maxLength={200}
          />
        </label>
        <label>
          Message
          <textarea
            name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Looks good — can we talk next week?"
            required
            rows={4}
            maxLength={5000}
          />
        </label>
        <button type="submit" className="primary-btn" disabled={pending}>
          {pending ? "Sending…" : "Send feedback"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}
      {done ? (
        <p className="success-text">Thanks — your feedback was sent.</p>
      ) : null}
    </section>
  );
}

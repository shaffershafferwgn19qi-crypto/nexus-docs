"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

type Mode = "file" | "link";

export function UploadPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("file");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sharePath, setSharePath] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSharePath(null);

    startTransition(async () => {
      try {
        let response: Response;
        if (mode === "link") {
          response = await fetch("/api/documents", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, url }),
          });
        } else {
          if (!file) {
            setError("Choose a PDF or image file");
            return;
          }
          const body = new FormData();
          body.set("title", title);
          body.set("file", file);
          response = await fetch("/api/documents", {
            method: "POST",
            body,
          });
        }

        const payload = (await response.json()) as {
          error?: string;
          document?: { sharePath: string };
        };

        if (!response.ok || !payload.document) {
          setError(payload.error || "Upload failed");
          return;
        }

        setSharePath(payload.document.sharePath);
        setTitle("");
        setUrl("");
        setFile(null);
        router.refresh();
      } catch {
        setError("Network error");
      }
    });
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Create a share</h2>
        <p>Upload a PDF or image, or paste a link. Get a shareable viewer URL.</p>
      </div>

      <div className="mode-toggle" role="tablist" aria-label="Share type">
        <button
          type="button"
          className={mode === "file" ? "active" : ""}
          onClick={() => setMode("file")}
        >
          PDF / Image
        </button>
        <button
          type="button"
          className={mode === "link" ? "active" : ""}
          onClick={() => setMode("link")}
        >
          Link
        </button>
      </div>

      <form className="upload-form" onSubmit={onSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Proposal for Acme"
            name="title"
          />
        </label>

        {mode === "file" ? (
          <label>
            File
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              name="file"
            />
          </label>
        ) : (
          <label>
            URL
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/proposal"
              name="url"
              type="url"
              required
            />
          </label>
        )}

        <button type="submit" className="primary-btn" disabled={pending}>
          {pending ? "Creating…" : "Generate share link"}
        </button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}
      {sharePath ? (
        <p className="success-text">
          Share link ready:{" "}
          <a href={sharePath}>
            {typeof window !== "undefined"
              ? `${window.location.origin}${sharePath}`
              : sharePath}
          </a>
        </p>
      ) : null}
    </section>
  );
}

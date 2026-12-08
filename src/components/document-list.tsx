import Link from "next/link";
import type { DocumentRow } from "@/lib/db";
import { publicSharePath } from "@/lib/documents";

export function DocumentList({
  documents,
  feedbackCounts,
}: {
  documents: DocumentRow[];
  feedbackCounts: Map<number, number>;
}) {
  if (documents.length === 0) {
    return (
      <section className="panel">
        <div className="panel-head">
          <h2>Your shares</h2>
          <p>No documents yet. Create one above.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Your shares</h2>
        <p>
          Open count, last opened, and feedback update when someone uses the
          public link.
        </p>
      </div>
      <ul className="doc-list">
        {documents.map((doc) => {
          const sharePath = publicSharePath(doc.slug);
          const feedbackCount = feedbackCounts.get(doc.id) ?? 0;
          return (
            <li key={doc.id} className="doc-row">
              <div>
                <p className="doc-title">{doc.title}</p>
                <p className="meta">
                  {doc.type.toUpperCase()} · opens {doc.open_count}
                  {doc.last_opened_at
                    ? ` · last ${new Date(doc.last_opened_at).toLocaleString()}`
                    : " · never opened"}
                  {` · feedback ${feedbackCount}`}
                </p>
              </div>
              <div className="doc-actions">
                <Link href={sharePath} className="ghost-link">
                  Open viewer
                </Link>
                <Link href={`/shares/${doc.slug}`} className="ghost-link">
                  View feedback
                </Link>
                <Link
                  href={`/shares/${doc.slug}/analytics`}
                  className="ghost-link"
                >
                  Analytics
                </Link>
                <code className="share-code">{sharePath}</code>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

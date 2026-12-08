import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getDocumentBySlug, publicSharePath } from "@/lib/documents";
import { listFeedbackForSlug } from "@/lib/feedback";

type Props = {
  params: Promise<{ slug: string }>;
};

async function OwnerFeedbackBody({ params }: Props) {
  await connection();
  const { slug } = await params;
  const doc = getDocumentBySlug(slug);
  if (!doc) notFound();

  const feedback = listFeedbackForSlug(slug);
  const sharePath = publicSharePath(doc.slug);

  return (
    <div className="shell">
      <header className="hero">
        <p className="brand-mark">Nexus Docs</p>
        <h1>Feedback inbox</h1>
        <p className="lede">
          Responses for <strong>{doc.title}</strong>.{" "}
          <Link href={sharePath}>Open public share</Link>
          {" · "}
          <Link href="/app">Back to dashboard</Link>
        </p>
      </header>

      <section className="panel">
        <div className="panel-head">
          <h2>
            {feedback.length} response{feedback.length === 1 ? "" : "s"}
          </h2>
          <p>
            Opens {doc.open_count}
            {doc.last_opened_at
              ? ` · last opened ${new Date(doc.last_opened_at).toLocaleString()}`
              : ""}
          </p>
        </div>

        {feedback.length === 0 ? (
          <p className="meta">No feedback yet.</p>
        ) : (
          <ul className="feedback-list">
            {feedback.map((item) => (
              <li key={item.id} className="feedback-item">
                <p className="feedback-body">{item.body}</p>
                <p className="meta">
                  {item.author_name || "Anonymous"}
                  {item.author_email ? ` · ${item.author_email}` : ""}
                  {" · "}
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function OwnerFeedbackPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="shell">
          <header className="hero">
            <p className="brand-mark">Nexus Docs</p>
            <h1>Loading feedback…</h1>
          </header>
        </div>
      }
    >
      <OwnerFeedbackBody {...props} />
    </Suspense>
  );
}

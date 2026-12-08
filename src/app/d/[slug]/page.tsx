import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { connection } from "next/server";
import { FeedbackForm } from "@/components/feedback-form";
import { getDocumentBySlug, recordOpen } from "@/lib/documents";
import { getEntitlements } from "@/lib/entitlements";

type Props = {
  params: Promise<{ slug: string }>;
};

async function ViewerBody({ params }: Props) {
  await connection();
  const { slug } = await params;
  const before = getDocumentBySlug(slug);
  if (!before) notFound();

  const doc = recordOpen(slug);
  if (!doc) notFound();
  const entitlements = getEntitlements();
  const showBranding = entitlements.showBranding;

  return (
    <div className="viewer">
      <header className="viewer-header">
        <div>
          {showBranding ? <p className="brand-mark">Nexus Docs</p> : null}
          <h1>{doc.title}</h1>
          <p className="meta">
            Opened {doc.open_count} time{doc.open_count === 1 ? "" : "s"}
            {doc.last_opened_at
              ? ` · last opened ${new Date(doc.last_opened_at).toLocaleString()}`
              : ""}
          </p>
        </div>
        <Link href="/app" className="ghost-link">
          Owner dashboard
        </Link>
      </header>

      <main className="viewer-main">
        {doc.type === "pdf" ? (
          <iframe
            title={doc.title}
            src={`/api/documents/${doc.slug}/file`}
            className="pdf-frame"
          />
        ) : null}

        {doc.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/documents/${doc.slug}/file`}
            alt={doc.title}
            className="image-frame"
          />
        ) : null}

        {doc.type === "link" ? (
          <div className="link-panel">
            <p>This share points to an external page.</p>
            <a
              href={doc.content}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-btn"
            >
              Open linked page
            </a>
            <p className="url-display">{doc.content}</p>
          </div>
        ) : null}

        <div className="viewer-feedback">
          <FeedbackForm slug={doc.slug} />
        </div>

        {showBranding ? (
          <p className="branding-footer meta">
            Shared with Nexus Docs · <Link href="/pricing">Remove branding</Link>
          </p>
        ) : null}
      </main>
    </div>
  );
}

export default function PublicViewerPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="viewer">
          <header className="viewer-header">
            <div>
              <h1>Loading…</h1>
            </div>
          </header>
        </div>
      }
    >
      <ViewerBody {...props} />
    </Suspense>
  );
}

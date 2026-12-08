import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getDocumentBySlug, publicSharePath } from "@/lib/documents";
import { getEntitlements } from "@/lib/entitlements";
import { listFeedbackForSlug } from "@/lib/feedback";

type Props = {
  params: Promise<{ slug: string }>;
};

async function AnalyticsBody({ params }: Props) {
  await connection();
  const { slug } = await params;
  const doc = getDocumentBySlug(slug);
  if (!doc) notFound();

  const entitlements = getEntitlements();
  const feedbackCount = listFeedbackForSlug(slug).length;
  const sharePath = publicSharePath(doc.slug);

  if (!entitlements.features.detailedAnalytics) {
    return (
      <div className="shell">
        <header className="hero">
          <p className="brand-mark">Nexus Docs</p>
          <h1>Detailed analytics</h1>
          <p className="lede">
            Page-level timing and heatmaps are a paid feature. Your free plan
            still includes open count and last opened.
          </p>
          <p className="meta">
            <Link href="/pricing">Upgrade on pricing</Link>
            {" · "}
            <Link href={`/shares/${doc.slug}`}>Feedback inbox</Link>
            {" · "}
            <Link href="/app">Dashboard</Link>
          </p>
        </header>
        <section className="panel">
          <div className="panel-head">
            <h2>Basic stats (available now)</h2>
            <p>
              Opens {doc.open_count}
              {doc.last_opened_at
                ? ` · last opened ${new Date(doc.last_opened_at).toLocaleString()}`
                : ""}
              {` · feedback ${feedbackCount}`}
            </p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="shell">
      <header className="hero">
        <p className="brand-mark">Nexus Docs</p>
        <h1>Detailed analytics</h1>
        <p className="lede">
          Paid analytics for <strong>{doc.title}</strong>. Page heatmaps and
          dwell time are stubbed until richer instrumentation lands.
        </p>
        <p className="meta">
          <Link href={sharePath}>Public share</Link>
          {" · "}
          <Link href={`/shares/${doc.slug}`}>Feedback</Link>
          {" · "}
          <Link href="/app">Dashboard</Link>
        </p>
      </header>

      <div className="stack">
        <section className="panel">
          <div className="panel-head">
            <h2>Engagement</h2>
            <p>Derived from current open + feedback counters.</p>
          </div>
          <ul className="feature-list">
            <li>Open count: {doc.open_count}</li>
            <li>
              Last opened:{" "}
              {doc.last_opened_at
                ? new Date(doc.last_opened_at).toLocaleString()
                : "never"}
            </li>
            <li>Feedback responses: {feedbackCount}</li>
            <li>Custom domain flag: {entitlements.customDomain || "not set"}</li>
            <li>
              Team seats: {entitlements.seatCount}/{entitlements.teamSeats}
            </li>
          </ul>
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2>Coming next</h2>
            <p>Stub placeholders for paid analytics depth.</p>
          </div>
          <ul className="feature-list">
            <li>Page dwell time — not instrumented yet</li>
            <li>Page heatmap — not instrumented yet</li>
            <li>Per-viewer identity — not instrumented yet</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function AnalyticsPage(props: Props) {
  return (
    <Suspense
      fallback={
        <div className="shell">
          <header className="hero">
            <p className="brand-mark">Nexus Docs</p>
            <h1>Loading analytics…</h1>
          </header>
        </div>
      }
    >
      <AnalyticsBody {...props} />
    </Suspense>
  );
}

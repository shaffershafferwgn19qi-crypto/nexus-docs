import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { DocumentList } from "@/components/document-list";
import { UploadPanel } from "@/components/upload-panel";
import { SiteChrome } from "@/components/site-chrome";
import { listDocuments } from "@/lib/documents";
import { getEntitlements } from "@/lib/entitlements";
import { countFeedbackForDocumentIds } from "@/lib/feedback";

async function DocumentsSection() {
  await connection();
  const documents = listDocuments();
  const entitlements = getEntitlements();
  const feedbackCounts = countFeedbackForDocumentIds(
    documents.map((doc) => doc.id),
  );
  return (
    <>
      <section className="panel plan-banner">
        <div className="panel-head">
          <h2>
            Plan: {entitlements.planName}
            {entitlements.priceMonthlyUsd
              ? ` ($${entitlements.priceMonthlyUsd}/mo)`
              : ""}
          </h2>
          <p>
            {entitlements.documentCount}/{entitlements.maxDocuments} documents ·{" "}
            {entitlements.seatCount} seat
            {entitlements.seatCount === 1 ? "" : "s"} · detailed analytics{" "}
            {entitlements.features.detailedAnalytics ? "on" : "locked"} ·{" "}
            <Link href="/pricing">Manage plan</Link>
          </p>
        </div>
      </section>
      <DocumentList documents={documents} feedbackCounts={feedbackCounts} />
    </>
  );
}

export default function DashboardPage() {
  return (
    <>
      <SiteChrome />
      <div className="shell">
        <header className="hero">
          <p className="brand-mark">Nexus Docs</p>
          <h1>Your shares</h1>
          <p className="lede">
            Upload a PDF, image, or link. Send one share URL. Track opens and
            collect feedback.
          </p>
        </header>

        <div className="stack">
          <UploadPanel />
          <Suspense
            fallback={
              <section className="panel">
                <div className="panel-head">
                  <h2>Your shares</h2>
                  <p>Loading documents…</p>
                </div>
              </section>
            }
          >
            <DocumentsSection />
          </Suspense>
        </div>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { SiteChrome } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: { absolute: "Nexus Docs vs generic document-send tools" },
  description:
    "How Nexus Docs compares to generic document-send and proposal-share tools for freelancers: lighter scope, self-host core, basic stats and feedback first.",
};

export default function CompareDocumentSendToolsPage() {
  return (
    <>
      <SiteChrome />
      <article className="shell compare-shell">
        <header className="hero">
          <p className="brand-mark">Nexus Docs</p>
          <h1>Vs generic document-send tools</h1>
          <p className="lede">
            Many products help you email a file or open a full data room. Nexus
            Docs aims at a narrower job: freelancers and small agencies sharing
            a proposal link, seeing opens, and collecting a quick reply.
          </p>
        </header>

        <section className="landing-section compare-block">
          <h2>What “document-send” usually means</h2>
          <p>
            Generic document-send tools often bundle large file transfer,
            enterprise permissions, NDAs, watermarking suites, or full virtual
            data rooms. That breadth is useful for complex deals — and
            overweight when you only need a client to open a proposal PDF and
            leave a note.
          </p>
        </section>

        <section className="landing-section compare-block">
          <h2>Where Nexus Docs stays focused</h2>
          <ul className="feature-list">
            <li>Upload PDF/image or paste a link → one share URL</li>
            <li>Public viewer with open count and last opened time</li>
            <li>Feedback form on the share page; owner inbox for replies</li>
            <li>Self-hostable MIT core; optional paid hosted upgrades later</li>
            <li>
              No attempt to replace a full data room, CRM, or e-signature suite
            </li>
          </ul>
        </section>

        <section className="landing-section compare-block">
          <h2>When to pick which</h2>
          <p>
            Choose a broad document-send or data-room product when you need
            granular page permissions, investor-grade audit trails, or
            multi-party deal rooms on day one.
          </p>
          <p>
            Choose Nexus Docs when you are a freelancer or small agency sending
            proposals weekly, want a calm share experience, and care first about
            “did they open it?” plus light feedback — with the option to
            self-host.
          </p>
        </section>

        <section className="landing-section compare-block">
          <h2>Pricing posture</h2>
          <p>
            Free covers the core loop. Personal (~$19/mo) and Team (~$49/mo) add
            limits, debranding, and deeper analytics. See{" "}
            <Link href="/pricing">current plans</Link>.
          </p>
        </section>

        <p className="meta">
          <Link href="/">Back to home</Link>
          {" · "}
          <Link href="/app">Open the app</Link>
        </p>
      </article>
    </>
  );
}

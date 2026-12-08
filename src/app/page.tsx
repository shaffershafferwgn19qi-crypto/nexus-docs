import type { Metadata } from "next";
import Link from "next/link";
import { LandingHeroArt } from "@/components/landing-hero-art";
import { SiteChrome } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: {
    absolute: "Nexus Docs — Share proposals. Know when they open.",
  },
  description:
    "Lightweight proposal sharing for freelancers and small agencies. Send one link, track opens, collect feedback. Self-hostable.",
};

export default function MarketingHomePage() {
  return (
    <div className="landing">
      <div className="landing-hero">
        <LandingHeroArt />
        <div className="landing-hero-shade" />
        <div className="landing-hero-content">
          <SiteChrome tone="inverse" />
          <div className="landing-hero-copy">
            <p className="landing-brand">Nexus Docs</p>
            <h1>Share the proposal. See when it opens.</h1>
            <p className="landing-support">
              Built for freelancers and small agencies who need a clean share
              link, basic view stats, and simple client feedback — without a
              heavy data room.
            </p>
            <div className="landing-cta-row">
              <Link href="/app" className="primary-btn">
                Start sharing
              </Link>
              <Link href="/pricing" className="ghost-btn">
                View pricing
              </Link>
            </div>
          </div>
        </div>
      </div>

      <section className="landing-section">
        <h2>One link. Clear signal.</h2>
        <p>
          Upload a PDF or image, or point at an existing URL. Nexus Docs gives
          you a public viewer, open count, last opened time, and a feedback
          form on the same page.
        </p>
      </section>

      <section className="landing-section">
        <h2>Self-host the core. Upgrade when you need more.</h2>
        <p>
          Free covers share + basic stats + feedback. Personal and Team unlock
          higher limits, debranding, and deeper analytics when you are ready.
        </p>
        <p>
          <Link href="/pricing">Compare plans</Link>
          {" · "}
          <Link href="/compare/document-send-tools">
            How we differ from generic document-send tools
          </Link>
        </p>
      </section>

      <footer className="landing-footer">
        <p className="brand-mark">Nexus Docs</p>
        <p className="meta">
          MIT-licensed self-host core ·{" "}
          <Link href="/app">Open the app</Link>
        </p>
      </footer>
    </div>
  );
}

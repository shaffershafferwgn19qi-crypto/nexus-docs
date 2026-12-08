import Link from "next/link";

export function SiteChrome({
  tone = "default",
}: {
  tone?: "default" | "inverse";
}) {
  return (
    <nav className={`site-nav ${tone === "inverse" ? "site-nav-inverse" : ""}`}>
      <Link href="/" className="site-nav-brand">
        Nexus Docs
      </Link>
      <div className="site-nav-links">
        <Link href="/pricing">Pricing</Link>
        <Link href="/compare/document-send-tools">Compare</Link>
        <Link href="/app" className="site-nav-cta">
          Open app
        </Link>
      </div>
    </nav>
  );
}

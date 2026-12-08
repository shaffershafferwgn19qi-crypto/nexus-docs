/** Original decorative hero plane — proposal share atmosphere, not a competitor mock. */
export function LandingHeroArt() {
  return (
    <div className="landing-hero-art" aria-hidden="true">
      <svg
        className="landing-hero-svg"
        viewBox="0 0 1440 820"
        xmlns="http://www.w3.org/2000/svg"
        role="presentation"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#16382c" />
            <stop offset="55%" stopColor="#0f6a4b" />
            <stop offset="100%" stopColor="#c9a66b" />
          </linearGradient>
          <linearGradient id="sheet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffaf2" />
            <stop offset="100%" stopColor="#e8efe9" />
          </linearGradient>
          <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="18"
              stdDeviation="24"
              floodColor="#0b1a14"
              floodOpacity="0.35"
            />
          </filter>
        </defs>
        <rect width="1440" height="820" fill="url(#sky)" />
        <circle cx="1180" cy="120" r="180" fill="#f3efe6" opacity="0.12" />
        <circle cx="220" cy="640" r="260" fill="#081911" opacity="0.25" />
        <g filter="url(#soft)" transform="translate(420 140)">
          <rect
            x="0"
            y="40"
            width="520"
            height="560"
            rx="18"
            fill="url(#sheet)"
          />
          <rect x="48" y="100" width="220" height="18" rx="9" fill="#1c241f" opacity="0.85" />
          <rect x="48" y="140" width="360" height="12" rx="6" fill="#5b675f" opacity="0.45" />
          <rect x="48" y="168" width="300" height="12" rx="6" fill="#5b675f" opacity="0.3" />
          <rect x="48" y="220" width="424" height="8" rx="4" fill="#0f6a4b" opacity="0.25" />
          <rect x="48" y="248" width="392" height="8" rx="4" fill="#0f6a4b" opacity="0.18" />
          <rect x="48" y="276" width="408" height="8" rx="4" fill="#0f6a4b" opacity="0.18" />
          <rect x="48" y="304" width="280" height="8" rx="4" fill="#0f6a4b" opacity="0.18" />
          <rect x="48" y="360" width="160" height="36" rx="18" fill="#0f6a4b" />
          <g transform="translate(280 420)">
            <rect width="180" height="90" rx="14" fill="#16382c" />
            <text
              x="20"
              y="38"
              fill="#f7fff9"
              fontFamily="Georgia, serif"
              fontSize="16"
            >
              Share link
            </text>
            <text
              x="20"
              y="64"
              fill="#b7d7c8"
              fontFamily="ui-monospace, monospace"
              fontSize="12"
            >
              /d/acme-proposal
            </text>
          </g>
          <g transform="translate(48 520)">
            <text
              x="0"
              y="18"
              fill="#5b675f"
              fontFamily="system-ui, sans-serif"
              fontSize="14"
            >
              Opened 3 times · last just now
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

// Draws the picture for a skill. In order of preference:
//   1. logoUrl - a brand logo image (a file in public/logos, or one added
//      through the admin panel)
//   2. icon    - one of the thin line icons drawn below, for skills that have
//      no brand logo (SQL, wireframing and so on)
//   3. the skill's two-letter symbol

// Each entry is the inside of a 24 x 24 SVG, drawn with a 1.5px stroke.
const LINE_ICONS: Record<string, React.ReactNode> = {
  // a database cylinder
  sql: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
  // a table mapped to an object
  orm: (
    <>
      <rect x="3" y="4" width="7" height="7" rx="1.5" />
      <rect x="14" y="13" width="7" height="7" rx="1.5" />
      <path d="M10 7.5h5.5a2 2 0 0 1 2 2V13" />
      <path d="m15.5 11 2 2 2-2" />
    </>
  ),
  // three separate modules
  modules: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="8" y="13" width="8" height="8" rx="1.5" />
    </>
  ),
  // a shield with a keyhole
  identity: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <circle cx="12" cy="10" r="2" />
      <path d="M12 12v4" />
    </>
  ),
  // a lab flask
  test: (
    <>
      <path d="M9 3h6" />
      <path d="M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  // a shipping box
  containers: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M4 7.5l8 4.5 8-4.5" />
      <path d="M12 12v9" />
    </>
  ),
  // a page split into header, sidebar and body
  wireframe: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 9v11" />
    </>
  ),
};

// The names the admin panel offers in its "line icon" list.
export const LINE_ICON_NAMES = Object.keys(LINE_ICONS);

type Props = {
  logoUrl: string | null;
  icon: string | null;
  symbol: string; // shown when there is no logo and no icon
  size: number; // width and height in pixels
};

export function TechLogo({ logoUrl, icon, symbol, size }: Props) {
  if (logoUrl) {
    // A plain <img>: logos are small files, so next/image has nothing to optimise.
    // An SVG shown through <img> cannot run scripts, which matters for uploads.
    // alt is empty because the skill's name is always written next to the logo.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logoUrl} alt="" width={size} height={size} style={{ objectFit: "contain" }} />;
  }

  if (icon !== null && icon in LINE_ICONS) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {LINE_ICONS[icon]}
      </svg>
    );
  }

  return (
    <span aria-hidden="true" style={{ fontSize: size * 0.5, fontWeight: 700, letterSpacing: "-0.04em" }}>
      {symbol}
    </span>
  );
}

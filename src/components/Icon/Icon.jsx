/**
 * Icon — the one icon family on the site (CHAIN_TASTE #21).
 *
 * All SVG, drawn on a 24-unit square, 1.5 stroke, square caps and mitred
 * joins (block route: no round ends). Render at 16, 20 or 24 only.
 * Colour is currentColor, so an icon takes the text colour of its parent.
 *
 *   <Icon name="arrow-left" />            16px, decorative (aria-hidden)
 *   <Icon name="close" size={20} label="Close" />   meaningful on its own
 *
 * Never use a text character (← × ✓ ▾) or an emoji as an icon.
 *
 * @param {{ name: keyof typeof PATHS, size?: 16 | 20 | 24, label?: string, className?: string }} props
 */
const PATHS = {
  "arrow-left": "M19 12H5M11 6l-6 6 6 6",
  "arrow-right": "M5 12h14M13 6l6 6-6 6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  check: "M5 12l5 5 9-10",
  "chevron-down": "M6 9l6 6 6-6",
  settings: "M4 7h9M18 7h2M4 17h3M12 17h8M13 5h5v4h-5zM7 15h5v4H7z",
  pencil: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  marker: "M9 15l-4 4h6l2-2M9 15l8-8 3 3-8 8z",
  eraser: "M8 20h12M4 16l9-9 6 6-7 7H8zM9 11l6 6",
  sparkle: "M12 3v6M12 15v6M3 12h6M15 12h6",
  outline: "M9 6h11M9 12h11M9 18h11M4 5h2v2H4zM4 11h2v2H4zM4 17h2v2H4z",
  wand: "M4 20L15 9M13 7l2-2 4 4-2 2zM18 3v2M21 6h-2",
  bulb: "M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0v2H8z",
  tag: "M3 3h8l10 10-8 8L3 11zM7 7h2v2H7z",
  hourglass: "M7 3h10M7 21h10M8 3l8 9-8 9M16 3l-8 9 8 9",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  import: "M12 3v12M7 10l5 5 5-5M4 21h16",
};

export default function Icon({ name, size = 16, label, className }) {
  const d = PATHS[name];
  if (!d) return null;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      focusable="false"
      style={{ flexShrink: 0, verticalAlign: "-0.125em" }}
    >
      <path d={d} />
    </svg>
  );
}

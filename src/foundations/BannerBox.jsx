/**
 * Storybook helper: the case-page banner box that code-drawn covers fill.
 * 824:467 on desktop, 4:3 below 640px (WorkDetail.module.css `.bannerWide`).
 */
export function BannerBox({ children, narrow = false }) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: narrow ? 360 : "var(--layout-case-media)",
        aspectRatio: narrow ? "4 / 3" : "824 / 467",
        overflow: "hidden",
        border: "1px solid var(--color-border-subtle)",
      }}
    >
      {children}
    </div>
  );
}

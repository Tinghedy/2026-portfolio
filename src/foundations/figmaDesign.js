/**
 * Links a story to its Figma frame, shown in the "Design" tab
 * (@storybook/addon-designs). Use as:
 *   parameters: { design: figmaDesign(FIGMA.workCard) }
 * Several frames → pass an array; each becomes its own sub-tab:
 *   design: [figmaDesign(FIGMA.a, "A"), figmaDesign(FIGMA.b, "B")]
 *
 * The embed needs a browser signed in to a Figma account that can open
 * the file (it's private).
 */
const FIGMA_FILE_URL = "https://www.figma.com/design/x2xfHe6kMY0IHgoM4WfbYq/2026_-Portfolio";

/** Node ids (any page works too: figmaDesign("133:58")). Design system page "01 Design system" (frame "C — Light Grey × Blue（定案）"). */
export const FIGMA = {
  styleC: "59:2",
  color: "59:7",
  type: "59:44",
  gridMotion: "59:51",
  workCardSection: "59:56",
  workCard: "60:44",
  workCardDefault: "60:31",
  workCardHover: "60:43",
};

export function figmaDesign(nodeId, name) {
  return {
    type: "figma",
    url: `${FIGMA_FILE_URL}?node-id=${nodeId.replace(":", "-")}`,
    ...(name && { name }),
  };
}

import { expect, userEvent, waitFor } from "storybook/test";
import ZoomViewer from "./ZoomViewer";

const meta = {
  title: "Components/ZoomViewer",
  component: ZoomViewer,
  tags: ["autodocs"],
  argTypes: {
    canvasWidth: { description: "畫布原始寬度（px）。" },
    canvasHeight: { description: "畫布原始高度（px）。" },
    maxZoom: { description: "最大放大倍數（相對原始尺寸）。", table: { defaultValue: { summary: "5" } } },
    label: { description: "檢視框的 aria-label（螢幕閱讀器念的名稱）。", table: { defaultValue: { summary: "Zoomable diagram" } } },
    children: { control: false, description: "畫布內容，尺寸要等於 canvasWidth × canvasHeight。" },
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "固定大小的檢視框，裡面放大型畫布（參考 mchiu.co.uk 的工作坊白板）。一開始整張縮進框裡；拖曳或捲動移動、右下角 ＋／− 或觸控板雙指縮放（最多放大到 5 倍）。頁面高度不會被大圖撐開。框高是 `--zoom-viewer-height`（min(480px, 70vh)）。",
      },
    },
  },
};
export default meta;

const W = 1600;
const H = 1800;

export const Demo = {
  play: async ({ canvas, step }) => {
    const region = canvas.getByRole("region", { name: "Demo canvas" });
    const zoomIn = canvas.getByRole("button", { name: "Zoom in" });
    const zoomOut = canvas.getByRole("button", { name: "Zoom out" });
    await step("一開始是整張縮進框裡：只能放大", async () => {
      await expect(region).toBeVisible();
      await waitFor(() => expect(zoomOut).toBeDisabled());
      await expect(zoomIn).toBeEnabled();
    });
    await step("放大一次後可以縮小", async () => {
      await userEvent.click(zoomIn);
      await waitFor(() => expect(zoomOut).toBeEnabled());
    });
  },
  render: () => (
    <div style={{ maxWidth: 760 }}>
      <ZoomViewer canvasWidth={W} canvasHeight={H} label="Demo canvas">
        <div style={{ width: W, height: H, background: "var(--color-bg-raised)", position: "relative" }}>
          {Array.from({ length: 24 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 80 + (i % 4) * 380,
                top: 80 + Math.floor(i / 4) * 280,
                width: 320,
                height: 200,
                display: "grid",
                placeItems: "center",
                background: "var(--color-bg-surface)",
                font: "var(--type-section)",
              }}
            >
              Board {i + 1}
            </div>
          ))}
        </div>
      </ZoomViewer>
    </div>
  ),
};

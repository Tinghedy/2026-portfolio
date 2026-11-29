import { expect } from "storybook/test";
import CoverTag, { DEFAULT_TAG_COLOR } from "./CoverTag";

const meta = {
  title: "Components/CoverTag（封面 badge）",
  component: CoverTag,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "作品卡片封面左上角的 badge，外觀是 `<Label variant=\"solid\">`。文字 = 後台「封面標籤」，底色 = 後台「標籤顏色」，沒設定時用主色藍；字色依底色自動選黑或白。",
      },
    },
  },
  argTypes: {
    label: { control: "text", description: "後台「封面標籤」。空的話不顯示 badge。" },
    color: { control: "color", description: "後台「標籤顏色」（hex）。沒設定 = 主色藍。", table: { defaultValue: { summary: DEFAULT_TAG_COLOR } } },
  },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", width: 360, aspectRatio: "3 / 2", background: "var(--color-bg-surface)" }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

export const Default = {
  args: { label: "Young Ones Awards — UX" },
  play: async ({ canvas }) => {
    const tag = canvas.getByText("Young Ones Awards — UX");
    await expect(tag).toHaveStyle({ backgroundColor: "rgb(16, 67, 229)", color: "rgb(255, 255, 255)" });
  },
};
export const CustomColor = {
  name: "自訂顏色（淺色底 → 黑字）",
  args: { label: "UI/UX", color: "#D8FF3E" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("UI/UX")).toHaveStyle({ color: "rgb(10, 10, 12)" });
  },
};
export const LongLabel = { name: "長文字（> 28 字自動換行）", args: { label: "2025 Taipei Metro Hackathon — First Place & Acer Award" } };

export const DarkCustomColor = {
  name: "自訂顏色（深色底 → 白字）",
  args: { label: "Research", color: "#3A2E5C" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Research")).toHaveStyle({ color: "rgb(255, 255, 255)" });
  },
};

export const Empty = {
  name: "沒有標籤 → 不顯示",
  args: { label: "" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent.trim()).toBe("");
  },
};

import { expect, userEvent, waitFor } from "storybook/test";
import { flip } from "../../motion/flip";
import WorkCard from "./WorkCard";
import { FIGMA, figmaDesign } from "../../foundations/figmaDesign";

// Id with an entry in HoverPlayCard/scripts.js, so the card plays its script.
const METROSENSE_ID = "59910d0d-63aa-4754-a6a5-c48079f927db";

const meta = {
  title: "Components/WorkCard",
  component: WorkCard,
  tags: ["autodocs"],
  parameters: {
    // Figma component set "Work Card": one sub-tab per State variant
    design: [
      figmaDesign(FIGMA.workCardDefault, "State=Default"),
      figmaDesign(FIGMA.workCardHover, "State=Hover"),
    ],
    docs: {
      description: {
        component:
          "作品卡片（Figma「Work Card」60:44）。封面左上角有 badge（`work.tag`／`work.tag_color`）；hover / 鍵盤 focus 時播放 HoverPlayCard 劇本。點擊會導向 `/works/:id`（Storybook 內不會開出案例頁）。",
      },
    },
  },
  argTypes: {
    work: {
      description:
        "作品資料（Supabase `projects` 一列）。卡片用到：`id`（連結）、`title`、`cover_image`（圖片或影片網址，空字串 = 無封面）、`year`／`tags[0]`（標題下那行）、`tag`／`tag_color`（封面 badge）、`hover_text`（游標提示）。",
      table: { type: { summary: "Work" } },
    },
  },
  decorators: [
    (Story) => {
      // Clicking a card sets flip.animating; the case overlay that clears it
      // doesn't exist here, so reset it to keep the card clickable.
      flip.animating = false;
      flip.pending = null;
      return (
        <div style={{ width: 360 }}>
          <Story />
        </div>
      );
    },
  ],
};
export default meta;

export const WithCover = {
  name: "Default · 有封面",
  play: async ({ canvas }) => {
    const card = canvas.getByRole("link");
    await expect(card).toHaveAttribute("href", `/works/${METROSENSE_ID}`);
    await expect(canvas.getByRole("heading", { name: "MetroSense 捷境" })).toBeVisible();
    await expect(canvas.getByText("2025")).toBeVisible();
    await expect(canvas.getByText("台北捷運 · UI/UX")).toBeVisible();
    // The test browser's real mouse stays where the previous story left it.
    // If that spot is inside this card, Chromium fires pointerenter when the
    // card renders under it and the card starts out active. Move the pointer
    // off the card first, so this checks the resting state.
    await userEvent.unhover(card);
    await waitFor(() => expect(card).not.toHaveAttribute("data-active"));
  },
  args: {
    work: {
      id: METROSENSE_ID,
      title: "MetroSense 捷境",
      cover_image: "/images/metrosense/metrosense-cover.webp",
      tags: ["UI Design", "Research"],
      tag: "台北捷運 · UI/UX",
      year: 2025,
    },
  },
};

export const WithoutScript = {
  name: "沒有劇本 · 自訂 badge 色",
  args: {
    work: {
      ...WithCover.args.work,
      id: "no-script",
      title: "沒有劇本的作品",
      tag: "Young Ones Awards",
      tag_color: "#1043E5",
    },
  },
};

export const NoCover = {
  name: "沒有封面",
  play: async ({ canvasElement, canvas }) => {
    await expect(canvasElement.querySelector("img, video")).toBeNull();
    // No year falls back to nothing; here year is set
    await expect(canvas.getByText("2024")).toBeVisible();
  },
  args: {
    work: {
      id: "no-cover",
      title: "尚未上傳封面",
      cover_image: "",
      tags: ["Research"],
      tag: null,
      year: 2024,
    },
  },
};

/** Figma「Work Card」State=Hover：滑鼠移上去，封面對焦、播放劇本。 */
export const Hover = {
  name: "Hover（State=Hover）",
  args: WithCover.args,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("link");
    await userEvent.hover(card);
    await waitFor(() => expect(card).toHaveAttribute("data-active"));
  },
};

/** 鍵盤 Tab 進來等同 hover；滑鼠點擊造成的 focus 不算。 */
export const KeyboardFocus = {
  name: "鍵盤 focus",
  args: WithCover.args,
  play: async ({ canvas }) => {
    const card = canvas.getByRole("link");
    await userEvent.tab();
    await expect(card).toHaveFocus();
    await waitFor(() => expect(card).toHaveAttribute("data-active"));
  },
};

export const LongTitle = {
  name: "長標題、沒有年份",
  args: {
    work: {
      ...WithCover.args.work,
      id: "long-title",
      title: "【2025 捷運盃黑客松】第一名 & Acer 創客獎：用 AI 助理重新設計台北捷運 App 的旅運體驗",
      year: null,
      tags: ["Hackathon"],
    },
  },
  play: async ({ canvas }) => {
    // Without a year, the secondary line falls back to the first tag
    await expect(canvas.getByText("Hackathon")).toBeVisible();
  },
};

export const WithTooltip = {
  name: "有游標提示（hover_text）",
  args: { work: { ...WithCover.args.work, hover_text: "UX Project\nPrivacy Protection" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveAttribute("data-tooltip", "UX Project\nPrivacy Protection");
  },
};

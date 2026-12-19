import { useRef } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import CaseSidebar from "./CaseSidebar";

const HEADINGS = [
  { id: "background", text: "背景" },
  { id: "problem", text: "問題定義" },
  { id: "research", text: "使用者研究" },
  { id: "design", text: "設計提案" },
  { id: "outcome", text: "成果" },
];

/**
 * A scroll container standing in for the case overlay sheet: the sidebar
 * finds it as its nearest scrolling ancestor, like on the site.
 */
function CaseFrame({ headings, onBack, backLabel }) {
  const rootRef = useRef(null);
  return (
    <div style={{ height: "100vh", overflowY: "auto", background: "var(--color-bg-page)" }}>
      <div ref={rootRef} style={{ display: "flex", alignItems: "flex-start" }}>
        <CaseSidebar headings={headings} onBack={onBack} backLabel={backLabel} rootRef={rootRef} />
        <article style={{ flex: 1, padding: "var(--spacing-xl)", maxWidth: "var(--layout-case-text)" }}>
          {headings.map(({ id, text }) => (
            <section key={id} style={{ minHeight: 560 }}>
              <h2 id={id} style={{ font: "var(--article-h2-font-lg)", letterSpacing: "var(--article-h2-tracking)", margin: 0 }}>
                {text}
              </h2>
              <p style={{ font: "var(--article-body-font)", color: "var(--color-text-secondary)" }}>段落內容……</p>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

const meta = {
  title: "Case Study/CaseSidebar",
  component: CaseSidebar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "案例頁左側欄（參考 meganyap.me）：返回作品集、由內文 h2 產生的目錄、回到頂端。捲到哪一節，目錄的那一項就帶 `aria-current=\"location\"`。寬度 `--layout-case-sidebar`（303px），標題字是 `--article-kicker-font`。≥ 1024px 才顯示（窄螢幕由案例頁隱藏）。",
      },
    },
  },
  argTypes: {
    headings: { description: "目錄項目：內文每個 h2 的 `id` 和文字。空陣列 = 不顯示目錄。" },
    onBack: { description: "點「← Works」時呼叫。" },
    backLabel: { description: "返回按鈕的文字。", table: { defaultValue: { summary: "Works" } } },
    rootRef: { control: false, description: "案例內容的容器（找 h2、算捲動位置用）。" },
  },
  args: { headings: HEADINGS, onBack: fn(), backLabel: "Works" },
  render: (args) => <CaseFrame {...args} />,
};
export default meta;

export const Default = {
  play: async ({ canvas, args, step }) => {
    const toc = canvas.getByRole("navigation", { name: "Table of contents" });
    const links = toc.querySelectorAll("a");

    await step("一開始目前位置是第一節", async () => {
      await expect(links).toHaveLength(5);
      await expect(links[0]).toHaveTextContent("01. 背景");
      await expect(links[0]).toHaveAttribute("aria-current", "location");
    });

    await step("點目錄跳到「設計提案」，目前位置跟著換", async () => {
      await userEvent.click(canvas.getByRole("link", { name: "04. 設計提案" }));
      await waitFor(() => expect(links[3]).toHaveAttribute("aria-current", "location"), { timeout: 3000 });
      await expect(links[0]).not.toHaveAttribute("aria-current");
    });

    await step("返回按鈕", async () => {
      await userEvent.click(canvas.getByRole("button", { name: /Works/ }));
      await expect(args.onBack).toHaveBeenCalledOnce();
    });
  },
};

export const NoHeadings = {
  name: "內文沒有 h2 → 不顯示目錄",
  args: { headings: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("navigation", { name: "Table of contents" })).toBeNull();
    await expect(canvas.getByRole("button", { name: /Back to top/ })).toBeVisible();
  },
};

export const CustomBackLabel = {
  name: "自訂返回文字",
  args: { backLabel: "Blog" },
};

import remarkGfm from "remark-gfm";

/** @type { import('@storybook/react-vite').StorybookConfig } */
const config = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    {
      // GitHub-flavoured Markdown (tables) in .mdx docs pages
      name: "@storybook/addon-docs",
      options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } },
    },
    "@storybook/addon-mcp",
    // "Design" tab: shows the story's Figma frame (parameters.design)
    "@storybook/addon-designs"
  ],
  "framework": "@storybook/react-vite",
  // Serve public/ like Vite does, so /tokens.css and /images/... resolve.
  "staticDirs": ["../public"]
};
export default config;

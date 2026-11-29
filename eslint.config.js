// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([globalIgnores(['dist']), {
  files: ['**/*.{js,jsx}'],
  extends: [
    js.configs.recommended,
    reactHooks.configs.flat.recommended,
    reactRefresh.configs.vite,
  ],
  languageOptions: {
    ecmaVersion: 2020,
    globals: globals.browser,
    parserOptions: {
      ecmaVersion: 'latest',
      ecmaFeatures: { jsx: true },
      sourceType: 'module',
    },
  },
  rules: {
    // Capitalised args too: Storybook decorators take `Story` and use it as <Story />
    'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^[A-Z_]' }],
  },
}, {
  // Files that run in Node (Vercel functions, config, local MCP server)
  files: ['api/**/*.js', 'vite.config.js', 'figma-mcp-server.js'],
  languageOptions: { globals: { ...globals.node } },
}, {
  // Storybook-only helpers: Fast Refresh boundaries don't matter here
  files: ['src/foundations/**'],
  rules: { 'react-refresh/only-export-components': 'off' },
}, ...storybook.configs["flat/recommended"]])

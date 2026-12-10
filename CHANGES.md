# CHANGES

New text added to the UI (CHAIN_TASTE §1: content is frozen; anything a
state needs is listed here).

## 2026-12-10 — taste pass

| Where | Text | Why |
|---|---|---|
| Blog list (`src/pages/Blog/Blog.jsx`) | Couldn't load posts. Try again later. | Error state was missing (#29): a failed query showed "No posts yet." |
| Notes (`src/pages/Notes/Notes.jsx`) | Couldn't load notes. Try again later. | Same: a failed query showed "No notes yet." |

Removed (decoration, not content): the six pastel Note card colours and the
coloured dot in the Note modal; emoji and text characters used as icons
(← → ↑ ‹ › × ✕ ✓ ▾ ⚙ 📅 📝 🪄 💡 🏷️ ⏳ ✨ 🎨 ✏️ 🖊️ 🧹), replaced by the SVG
`<Icon>` family. The words next to them are unchanged.

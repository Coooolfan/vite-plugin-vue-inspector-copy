# vite-plugin-vue-inspector-copy

[简体中文](./README.zh-CN.md)

Zero-config companion Vite plugin for `vite-plugin-vue-devtools` / `vite-plugin-vue-inspector`.

## What It Does

It replaces every entry that ultimately calls `window.__VUE_INSPECTOR__.openInEditor(...)` with browser-side source-location copying. It no longer requests Vite's `/__open-in-editor` endpoint or opens an editor.

The copied text is always:

```txt
file:line:column
```

If `line` or `column` is missing, only existing parts are included.

This covers the page component inspector and DevTools panel Open in Editor entries such as component tree, assets, routes, and graph, as long as they ultimately go through `__VUE_INSPECTOR__.openInEditor(...)`.

## Usage

```ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import vueInspectorCopy from 'vite-plugin-vue-inspector-copy'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools({ launchEditor: 'zed' }),
    vueInspectorCopy(),
  ],
})
```

No options are required.

## Git Dependency Install

```json
{
  "devDependencies": {
    "vite-plugin-vue-inspector-copy": "git+ssh://git@github.com:Coooolfan/vite-plugin-vue-inspector-copy.git#v0.1.0"
  }
}
```

## Behavior

- Dev-only: the plugin uses `apply: 'serve'`, so production builds do not inject anything.
- Injects a browser-side `type="module"` script through `transformIndexHtml`.
- Waits up to 10 seconds for `window.__VUE_INSPECTOR__`, polling every 50 ms.
- Patches `inspector.openInEditor` and never falls back to the original editor opener.
- Supports `openInEditor(url: URL)` by reading `file`, `line`, and `column` from the URL query.
- Supports `openInEditor(baseUrl, file, line, column)`.
- Uses `navigator.clipboard.writeText` first, then falls back to `document.execCommand('copy')` when unavailable or failed.
- Logs copy success and failure in the browser console; failures do not open an editor.
- If copy succeeds while `inspector.enabled === true`, calls `inspector.disable?.()` to leave page-picking mode.
- If no `window.__VUE_INSPECTOR__` exists, it stops silently after the timeout.

## Package Notes

- ESM only.
- No Vue runtime dependency.
- `vite` is a peer dependency.
- Built files are committed under `dist/` for Git dependency usage.

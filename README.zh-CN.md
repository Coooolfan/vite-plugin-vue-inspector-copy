# vite-plugin-vue-inspector-copy

[English](./README.md)

零配置 Vite 伴生插件，用于 `vite-plugin-vue-devtools` / `vite-plugin-vue-inspector`。

## 功能

插件会把所有最终调用到 `window.__VUE_INSPECTOR__.openInEditor(...)` 的入口替换为浏览器内复制源码位置，不再请求 Vite 的 `/__open-in-editor`，也不再打开编辑器。

复制内容固定为：

```txt
file:line:column
```

如果缺少 `line` 或 `column`，只拼接存在的部分。

这覆盖页面上的 component inspector，也覆盖 DevTools 面板里的 component tree、assets、routes、graph 等 Open in Editor 入口，只要它们最终走 `__VUE_INSPECTOR__.openInEditor(...)`。

## 使用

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

无需配置。

## Git Dependency 安装

```json
{
  "devDependencies": {
    "vite-plugin-vue-inspector-copy": "git+ssh://git@github.com:Coooolfan/vite-plugin-vue-inspector-copy.git#v0.1.0"
  }
}
```

## 行为细节

- 仅开发环境生效：插件使用 `apply: 'serve'`，生产构建不会注入任何脚本。
- 通过 `transformIndexHtml` 注入浏览器端 `type="module"` script。
- 以 50 ms 间隔轮询等待 `window.__VUE_INSPECTOR__`，最多等待 10 秒。
- 只 patch `inspector.openInEditor`，不会 fallback 调用原始打开编辑器逻辑。
- 支持 `openInEditor(url: URL)`，从 URL query 中读取 `file`、`line`、`column`。
- 支持 `openInEditor(baseUrl, file, line, column)`。
- 优先使用 `navigator.clipboard.writeText`，失败或不可用时 fallback 到 `document.execCommand('copy')`。
- 复制成功和失败都会输出浏览器 console 信息；失败时不会打开编辑器。
- 如果复制发生时 `inspector.enabled === true`，复制成功后调用 `inspector.disable?.()` 退出页面点选状态。
- 如果页面没有 `window.__VUE_INSPECTOR__`，超时后静默停止，不报错。

## 包说明

- 仅支持 ESM。
- 不依赖 Vue runtime。
- `vite` 是 peer dependency。
- 已提交 `dist/` 产物，方便作为 Git dependency 直接安装使用。

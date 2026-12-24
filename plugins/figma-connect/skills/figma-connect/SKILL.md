---
name: figma-connect
description: 通过 Figma 官方 MCP 读取和修改设计稿。用户给出 figma.com 链接，或要求查看、实现、新建、修改 Figma 设计时使用。不要用浏览器或电脑控制去操作 Figma。
---

# Figma 读写

## 只走 MCP

所有 Figma 操作都通过本插件的 `figma-official` MCP 完成。不要用 Browser Use、Computer Use 或其他方式打开并点击 Figma，MCP 失败时也一样。用户明确要求用浏览器时除外。

工具不存在或返回未授权时停下来，请用户登录 Figma。Codex App 和命令行把登录凭证存在不同的位置，按用户正在使用的入口只给对应的一条命令：

```bash
# Codex App
codex --enable secret_auth_storage mcp login figma-official
# Codex 命令行
codex mcp login figma-official
```

用户在浏览器里同意授权后，请他们完全退出 Codex 再打开，新建会话。用户说已经登录但工具仍不存在时，通常是登录到了另一个位置，给出上面对应的命令，不要只让用户反复重启。`codex mcp list` 默认只反映命令行的登录状态，不能用来判断 App。

返回权限不足或额度用完时，把原始错误告诉用户，并说明需要的文件权限或席位。不要反复重试。

`use_figma` 等写入工具执行前，Codex 会请用户批准。调用被拒绝、取消，或提示当前模式无法批准时，立即停止写入，告诉用户需要在可以点击批准的会话中重试。不要换用其他写入工具绕过，不要另起 Codex 进程，也不要查找或读取 Token、Keychain、`~/.codex` 等凭证和配置。

## 解析链接

`figma.com/design/<fileKey>/<名称>?node-id=1-2` 中，`fileKey` 是文件标识，`node-id` 的 `1-2` 在工具里写作 `1:2`。没有 `node-id` 时先读取文件结构，再确定目标节点。

## 读取

1. 用 `get_metadata` 看结构，用 `get_screenshot` 看效果。截图默认只返回网址，沙箱不能联网时传 `enableBase64Response: true` 直接取回图片。
2. 要写代码时，对目标节点调用 `get_design_context`；需要设计变量时调用 `get_variable_defs`。
3. 节点太大时按子节点分批读取。读取有次数限制，已有的结果直接复用。

## 写入

`use_figma` 在目标文件里执行一段 JavaScript（Figma Plugin API）。

Figma 的 MCP 自带官方说明，可以用 `read_mcp_resource` 读取。首次写入前读一次 `skill://figma/figma-use/SKILL.md`；它引用的其他文档只在当前任务用得到或脚本报错时再读。简单的新建和修改不需要搜索设计系统，除非用户要求使用组件库，或文件里已经在用。

动手前：

- 先读目标页面，确认要改的节点 ID、类型和名称。
- 没有明确要求修改原稿时，在空白位置新建 Frame，不覆盖已有内容。
- 删除节点，或改动用户没有提到的内容前，先问用户。
- 文件里有组件、变量或文字样式时优先复用。

写脚本时：

- 直接写顶层 `await` 和 `return`，不套异步函数，也不调用 `figma.closePlugin()`。
- 每次调用都从第一个页面开始。目标在其他页面时，先 `await figma.setCurrentPageAsync(page)`。
- 修改文字前先 `await figma.loadFontAsync(...)`，字体以节点现有的 `fontName` 为准。
- 颜色分量用 0 到 1。`fills` 和 `strokes` 要整组重新赋值。
- 有排列关系的内容用自动布局。先把子节点放进自动布局容器，再设置 `FILL`。
- 返回所有新建和修改过的节点 ID，后续调用用这些 ID 定位。

每次写入只做一个完整的小步骤。脚本报错时，先读取画布确认有没有留下部分改动，再修正重试，避免重复创建。

写完后用 `get_screenshot` 检查文字截断、重叠和错位，有问题就修正。最后告诉用户改了什么，并附上节点链接。没有截图验证过的结果要说明。

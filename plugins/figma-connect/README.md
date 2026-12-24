# figma-connect

让 Codex 直接读取和修改 Figma 设计稿，用第三方 API 也可以，不需要登录 ChatGPT，也不会用浏览器去点 Figma。

插件连接 Figma 官方的远程 MCP，用你自己的 Figma 账号授权，只能访问你有权限的文件。登录凭证存在你自己的电脑上，不经过我们的服务器。

> 本插件不是 Figma 官方出品，与 Figma, Inc. 没有关联。

## 准备

- 已安装 Codex，电脑上有 Git。
- 有 Figma 账号。修改设计稿需要该文件的编辑权限，Starter 套餐不支持修改。
- 使用的模型支持工具调用。
- 网络能访问 GitHub 和 Figma。

只装了 Codex App、终端提示 `command not found: codex` 时，Mac 用户先运行这行，再在同一个窗口里继续：

```bash
alias codex="/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex"
```

## 安装

```bash
codex plugin marketplace add https://github.com/uxndigital/uxndigital-plugins.git
codex plugin add figma-connect@uxndigital
```

## 登录 Figma

Codex App 和命令行的登录是分开的，按你使用的入口选择。两边都用就各登录一次。

| 使用的入口 | 登录 | 检查 |
|---|---|---|
| Codex App | `codex --enable secret_auth_storage mcp login figma-official` | `codex --enable secret_auth_storage mcp list` |
| Codex 命令行 | `codex mcp login figma-official` | `codex mcp list` |

检查结果中 `figma-official` 显示 `OAuth` 表示已登录。完成后完全退出 Codex 再打开，新建对话。

## 使用

把 Figma 链接发给 Codex，直接说要做什么：

- “按这个 Figma 链接写一个网页。”
- “在这个文件里新建一个登录页。”
- “把这个按钮的文字改成‘立即购买’。”

修改设计稿前，Codex 会弹出批准请求，确认是目标文件后再同意。选“始终批准”后，修改任何 Figma 文件都不再询问。`codex exec` 等非交互模式无法批准，默认只能读取。

## 常见问题

**提示没有 `figma-official` 工具，或没有登录**

多半是登录到了另一个入口。按上面的表重新登录，再完全退出并重新打开 Codex。

**检查能不能连上 Figma**

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://mcp.figma.com/mcp
```

显示 `401` 或 `405` 之类的数字是正常的，`000` 表示连不上。

**提示次数用完**

Figma 按账号席位限制读取次数，以[官方说明](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/)为准。

**公司账号登录后仍不能用**

组织版和企业版可能需要管理员先批准。

**换一个 Figma 账号**

把登录命令里的 `login` 换成 `logout` 运行一次，再重新登录。

## 卸载

先按上一条退出登录，再运行：

```bash
codex plugin remove figma-connect@uxndigital
codex plugin marketplace remove uxndigital
```

已在 macOS 上测试，Windows 还没有测试过。

# uxndigital-plugins

公开的 Codex 插件。安装不需要 GitHub 账号。

| 插件 | 用途 |
|---|---|
| [figma-connect](plugins/figma-connect/README.md) | 让 Codex 直接读取和修改 Figma 设计稿，用第三方 API 也可以，不需要登录 ChatGPT |

## 安装 figma-connect

在终端依次运行：

```bash
codex plugin marketplace add https://github.com/uxndigital/uxndigital-plugins.git
codex plugin add figma-connect@uxndigital
```

然后登录自己的 Figma 账号，浏览器打开后点击同意：

```bash
# 使用 Codex App
codex --enable secret_auth_storage mcp login figma-official

# 使用 Codex 命令行
codex mcp login figma-official
```

最后完全退出 Codex 再打开，新建一个对话，把 Figma 链接发给它就可以了。

遇到问题请看[使用说明](plugins/figma-connect/README.md)。

## 更新

```bash
codex plugin marketplace upgrade uxndigital
codex plugin add figma-connect@uxndigital
```

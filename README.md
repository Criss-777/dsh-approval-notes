# dsh-approval-notes

Approval notes as a collapsible card — for the DeepSeek Harness chat.

[中文说明](#中文) · [Install](#install) · [Fence format](#fence-format) · [Behaviour](#behaviour) · [Limitations](#limitations)

## What it does

Every permission prompt in DSH carries a one-line reason. When the agent explains the request in the conversation as well, that explanation is ordinary Markdown: it scrolls away, it crowds the transcript, and it looks exactly like the rest of the chat.

This plugin gives that explanation a shape. Write it in an `approval` code fence and it renders as a card instead of a code block:

- a blue rail and an `审批` chip identify it at a glance;
- three fixed columns keep the chip, the dashes, the sequence number and the labels aligned, at any digit count and any font size;
- the newest note stays open, earlier ones fold to a single summary line, and one click toggles either way.

## Install

Sidebar → **Plugins → Add plugin**, then either:

```
dsh-approval-notes
```

```
github:Criss-777/dsh-approval-notes
```

Then enable **Approval notes** and reload the page.

## Fence format

````markdown
```approval
第 7 次 | Short description of the action
为什么批 | The rule or boundary that forces approval
影响到哪 | Files, directories or services touched
怎么撤回 | How to restore the previous state
```
````

The first line becomes the header: the sequence number after the language, the description after the first `|`. Every following `key | value` line becomes a row. Spaces inside the sequence number are dropped when rendered, so `第 7 次`, `第 12 次` and `第 100 次` all fit.

Nothing is required beyond the fence: the plugin reads the code block's text and never calls a tool.

## Behaviour

| State | What you see |
|---|---|
| Newest note | Open: header plus every row |
| Earlier notes | Folded to one line: number and description |
| Click / Enter / Space | Toggle that note |
| Your own toggle | Kept; a later note will not fold it again |

Folding follows mount order, which stands in for document order. Manual state is remembered per note until you reload the page.

## Limitations

- Web surface only; the terminal CLI renders the fence as plain code
- The three columns are fixed at `3em / 4em / 1fr`, so a label longer than four characters is truncated with an ellipsis
- A note that is still streaming renders as the plain code block until it settles
- Labels are whatever the author writes; the plugin does not translate them

## Token cost

**Zero beyond the text itself.** The plugin is a browser-side fence renderer: it registers no tool, adds no prompt section and injects nothing into a session. Everything it draws — padding, rules, folding — costs no tokens.

## Compatibility

Tested with DeepSeek Harness `0.2.2-rc.5` on Windows. It uses only the client module loader and the `conversation.chat.markdown.fence` slot.

## License

MIT © Criss-777

---

## 中文

把审批说明渲染成卡片，而不是一段会滚走的普通文字。

在对话里用 `approval` 围栏写说明：

````markdown
```approval
第 7 次 | 这次要做什么
为什么批 | 被哪条规则挡住
影响到哪 | 动到哪些文件或服务
怎么撤回 | 怎么恢复原状
```
````

第一行是标题（`第 N 次` + 一句动作描述），后面每行 `标签 | 内容` 成为一行。渲染时序号里的空格会被去掉，所以三位数也不会顶到标签。

**行为**：最新一条默认展开，历史条目自动折叠成一行，点击可展开或收起；你手动展开过的不会被后续审批再折叠。折叠依据挂载顺序（等同文档顺序）。

**不消耗任何 token**：插件只在浏览器端渲染围栏，不注册工具、不注入会话内容。

**限制**：仅 Web 界面生效；三列宽度固定，标签超过四个字会被省略号截断；说明行仍在流式输出时先显示为普通代码块。

安装：侧边栏 **插件 → 添加插件**，输入 `dsh-approval-notes` 或 `github:Criss-777/dsh-approval-notes`，启用后刷新页面。

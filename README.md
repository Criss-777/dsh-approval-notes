# dsh-approval-notes

中文名 **审批说明**。Renders approval notes as a collapsible card — for the DeepSeek Harness chat.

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
Short description of the action
为什么批 | The rule or boundary that forces approval
影响到哪 | Files, directories or services touched
怎么撤回 | How to restore the previous state
```
````

The first line is the argument: it becomes the card's title. Every following `key | value` line becomes a row. Nothing is required beyond the fence: the plugin reads the code block's text and never calls a tool.

Numbers are not written by hand. The card numbers itself, and the mode is a switch in **Settings → 审批说明**:

| Mode | Header |
|---|---|
| 按对话编号 (default) | `审批 · 第 3 次` — counts the notes on screen, so each conversation starts at 1 |
| 不显示编号 | `审批 · 申请说明` — no counter at all |

The same settings page carries a **card language** switch: 中文 shows `审批 / 第3次 / 申请说明`, English shows `Approval / #3 / Note`. The labels inside a note follow the language of the conversation, so an English user writes `Why | Impact | Undo` and a Chinese user writes `为什么批 | 影响到哪 | 怎么撤回`. The settings page translates too; only the sidebar entry keeps its Chinese name 审批说明.

Clicking the `审批` chip flips the numbering switch from the card itself.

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
- Numbering counts the notes rendered in the current page; it is not stored per conversation

## Token cost

**A small fixed prompt section.** Since 1.1.0 the Host half registers one system-prompt section describing the note format, so installing the plugin is enough — you do not have to write the rule into your own `AGENTS.md`. Since 1.2.0 that section also covers the three behaviours a card alone cannot enforce: mirror the facts into the call's justification, write a fresh block for every retry or batch, and explain in chat when a tool generates its own English approval text.

That section is a single stable prefix of roughly 300 tokens and is served from the prompt cache after the first request. It runs only while the plugin's Loader row is enabled.

Everything the card draws — padding, rules, numbering, folding — costs no tokens: the rendering is browser-side and registers no tool.

## Compatibility

Tested with DeepSeek Harness `0.2.2-rc.5` on Windows. It uses only the client module loader, the `conversation.chat.markdown.fence` slot and the `settings.section` slot.

## License

MIT © Criss-777

---

## 中文

把审批说明渲染成卡片，而不是一段会滚走的普通文字。

在对话里用 `approval` 围栏写说明：

````markdown
```approval
这次要做什么
为什么批 | 被哪条规则挡住
影响到哪 | 动到哪些文件或服务
怎么撤回 | 怎么恢复原状
```
````

第一行是标题（只写动作），后面每行 `标签 | 内容` 成为一行。

**编号不用手写**，卡片自己会数。模式在 **设置 → 审批说明** 里切换：

| 模式 | 标题行 |
|---|---|
| 按对话编号（默认） | `审批 · 第 3 次` —— 数当前会话里的卡片，换会话从 1 开始 |
| 不显示编号 | `审批 · 申请说明` —— 不显示计数 |

点卡片上的「审批」胶囊也能直接切，和设置页是同一个开关。

**行为**：最新一条默认展开，历史条目自动折叠成一行，点击可展开或收起；你手动展开过的不会被后续审批再折叠。折叠依据挂载顺序（等同文档顺序）。

**token 成本**：1.1.0 起，Host 侧会注册一段系统提示，说明围栏格式——**装了插件就够，不用自己往 `AGENTS.md` 里写规则**。1.2.0 起这段还覆盖了卡片本身管不了的三档行为：把要点写进调用的 `justification`、每次重试或批量调用都重写一块、工具自带英文文案时在对话里补中文。

这段是稳定前缀，约 300 token，首次请求后走提示词缓存；插件行禁用时不再注入。卡片本身的绘制（对齐、引导线、编号、折叠）不消耗 token。

**限制**：仅 Web 界面生效；三列宽度固定，标签超过四个字会被省略号截断；说明行仍在流式输出时先显示为普通代码块；编号只数当前页面已渲染的卡片，不按会话持久化。

安装：侧边栏 **插件 → 添加插件**，输入 `dsh-approval-notes` 或 `github:Criss-777/dsh-approval-notes`，启用后刷新页面。

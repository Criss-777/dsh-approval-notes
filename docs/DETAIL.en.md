# Approval notes

Renders an `approval` code fence as a card, so "what will run and why you must approve it" stands apart from ordinary chat text.

## What it renders

```
┌─ blue rail ─────────────────────────────────┐
  [审批] 第7次 __   Re-run region-diff.py, compare the corner
  —— 为什么批       Needs screen capture and a demo process
  —— 影响到哪       Overwrites two png files
  —— 怎么撤回       Delete the two png files
└─────────────────────────────────────────────┘
```

- **Chip and rail** mark the block as an approval note rather than a reply;
- **Three fixed columns** — `3em` (chip / dashes), `4em` (number / labels), `1fr` (content). Header and rows share one grid, so the chip lines up with the dashes and the number lines up with the labels by construction, independent of font metrics or digit count;
- **Spaces dropped in the number**: `第 7 次` renders as `第7次`, leaving room for the trailing rule and keeping three-digit numbers intact.

## Folding

| State | Appearance |
|---|---|
| Newest note | Open: header plus every row |
| Earlier notes | Folded to one summary line |
| Click / Enter / Space | Toggle that note |
| A note you opened | A later approval will not fold it again |

Folding follows mount order, which usually equals document order; it is recomputed on reload.

## Fence format

The first line is the header: `第 N 次 | description`. Each following `label | value` line becomes a row. Labels are meant to be four characters wide (the column is 4em); longer ones are truncated with an ellipsis.

## What it does not do

- It does not translate labels: whatever you write is what renders;
- It does not change approval behaviour; DSH still owns the prompt;
- It does not hide steps: a note that is still streaming shows as a plain code block until it settles.

## Token cost

Zero. The plugin is a browser-side renderer only: no tool, no prompt section, no session injection. Alignment, rules and folding are drawing, not context.

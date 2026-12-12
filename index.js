/**
 * Host half: teach the agent the note format so installing this plugin is enough.
 * The rendering itself lives in client.js; this section only describes what to write.
 */
export const inject = ['systemPrompt']

const NOTE = [
  'Approval notes: before any operation that may need the user\'s approval (writing outside the workspace, running a command outside it, or anything that triggers a permission prompt), write one `approval` fenced block in the same message, immediately before the call:',
  'first line — one sentence saying what this request will do; it must not contain a "|" character;',
  'then one line per field, `label | value`;',
  'write the labels in the language the user is writing in — Chinese: 为什么批 / 影响到哪 / 怎么撤回; English: Why / Impact / Undo — four characters each is only a guideline for Chinese;',
  'do not write a sequence number — the viewer numbers the notes itself;',
  'keep every line short enough not to wrap.',
  'A call that carries a justification argument must put the same facts, condensed, into that argument: it becomes the approval prompt title, and the tool prefixes an English "escalate sandbox to …:" that cannot be removed.',
  'Write a fresh block for every call. Retries, a batch of several calls, and repeated escalations each need their own block; never write "same as above" or refer to an earlier note.',
  'Some tools, plugin_manager for example, generate English approval text that cannot be changed, so the chat note must carry the explanation.',
].join('\n')

/** Register the note-format section with the system prompt. */
export function apply(ctx) {
  ctx.systemPrompt.section({
    name: 'approval-notes',
    order: 800,
    text: NOTE,
  })
}

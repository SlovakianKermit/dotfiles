import { Plugin } from "@opencode/plugin"

// Keyword that forces a supermemory lookup. Type "recall" anywhere in a user
// message (optionally "!recall" or "sm:recall"); the rest of the message is
// used as the search query.
const RECALL_ALIAS = "recall"
const RECALL_MARKER = `MEMORY LOOKUP (keyword "${RECALL_ALIAS}"):`

function recallDirective(text: string): string | undefined {
  // The prompt hook can fire more than once for the same message (e.g. retries
  // or multiple plugin instances). Never append a second directive: the first
  // one already contains the literal word "recall" and would otherwise be
  // matched again, nesting the previous directive inside the new query.
  if (text.includes(RECALL_MARKER)) return
  const match = text.match(/\brecall\b[:\s]*(.*)$/is)
  if (!match) return
  const query = match[1].trim() || text.trim()
  return [
    RECALL_MARKER,
    `Before answering, call the supermemory tool with mode "search" and query: ${JSON.stringify(query)}`,
    "Use anything relevant; ignore it if it is unrelated.",
  ].join("\n")
}

export default Plugin.define({
  id: "recall-keyword",
  async setup(ctx) {
    // The session "prompt" hook only sees inbound prompt text (the user's
    // messages), never assistant output or tool results, so the keyword cannot
    // fire on anything the agent writes.
    await ctx.session.hook("prompt", (event) => {
      const directive = recallDirective(event.prompt.text)
      if (directive) {
        event.prompt.text = `${event.prompt.text}\n\n${directive}`
      }
    })
  },
})

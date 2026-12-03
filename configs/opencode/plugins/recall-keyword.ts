import { Plugin } from "@opencode/plugin"

// Keyword that forces a supermemory lookup. Type "recall <question>" (or "!recall ...").
const RECALL_KEYWORD = "recall"

function recallDirective(text: string): string | undefined {
  const match = text.match(
    new RegExp(`^\\s*(?:!|sm:)?${RECALL_KEYWORD}\\b[:\\s]*(.*)$`, "is"),
  )
  if (!match) return
  const query = match[1].trim() || text.trim()
  return [
    `MEMORY LOOKUP (keyword "${RECALL_KEYWORD}"):`,
    `Before answering, call the supermemory tool with mode "search" and query: ${JSON.stringify(query)}`,
    "Use anything relevant; ignore it if it is unrelated.",
  ].join("\n")
}

export default Plugin.define({
  id: "recall-keyword",
  async setup(ctx) {
    await ctx.session.hook("prompt", (event) => {
      const directive = recallDirective(event.prompt.text)
      if (directive) {
        event.prompt.text = `${event.prompt.text}\n\n${directive}`
      }
    })
  },
})

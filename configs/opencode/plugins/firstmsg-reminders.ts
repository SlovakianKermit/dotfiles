import { Plugin } from "@opencode/plugin"

// Keyword that forces a supermemory lookup. Type "recall <question>" (or "!recall ...").
const RECALL_KEYWORD = "recall"

const REMINDERS = [
  "REMINDERS:",
  "- When ssh'ing via any alias from ~/.ssh/config (proxmox, laptop, valheim, odysseus-lxc, odysseus-docker), pass `-o RemoteCommand=none -o RequestTTY=no`. Those configs set RemoteCommand (fish / docker exec) which hangs non-interactive ssh.",
  "- User scripts live in ~/.local/bin.",
  "- ~/dotfiles is a GitHub push mirror only - never write to it or treat it as the source of truth. Edit the live files (e.g. ~/.local/bin, ~/.local/share/man, ~/.config/...) and let dotfiles-sync.sh push mirror them.",
  "- `sudo` is allowed - the shell permission denylist does not block it. Use sudo when a task needs elevated privileges.",
  "- After making large changes (scripts, configs, skills, man pages, or OpenCode settings), run `dotfiles-sync.sh push \"<message>\"` to mirror them to the ~/dotfiles GitHub repo.",
].join("\n")

const seen = new Set<string>()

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
  id: "firstmsg-reminders",
  async setup(ctx) {
    await ctx.session.hook("prompt", (event) => {
      const id = (event as { sessionID?: string }).sessionID
      const directive = recallDirective(event.prompt.text)
      if (directive) {
        event.prompt.text = `${event.prompt.text}\n\n${directive}`
      }
      if (!id || seen.has(id)) return
      seen.add(id)
      event.prompt.text = `${event.prompt.text}\n\n${REMINDERS}`
    })
  },
})

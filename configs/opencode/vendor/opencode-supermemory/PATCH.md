# Local patch: model/provider exclusion

Based on `opencode-supermemory@2.0.15`.

Adds an isolation guard so sessions using an excluded provider or model never
interact with Supermemory:

- No profile/recall/compaction injection into excluded sessions (`session.context`,
  `session.compaction` hooks skip when `event.model` matches an exclusion).
- No capture of excluded sessions: turn capture, session-end capture, compaction
  summaries, and tool calls are all blocked for sessions whose current model or
  any message's model matches an exclusion.
- `supermemory` / `supermemory_recall` tool calls return
  `Supermemory is disabled for local/uncensored model sessions.`

Configured via `~/.config/opencode/supermemory.jsonc`:

```jsonc
"excludeProviders": ["local"],
"excludeModels": ["*heretic*", "*abliterated*", "*uncensored*"]
```

Set `OPENCODE_DISABLE_SUPERMEMORY=1` to make the plugin a complete no-op (no
tools, hooks, or network calls). Used by the `heretic` fish wrapper for the
isolated local-model profile.

Patched files: `dist/server.js` (V2 plugin entrypoint) and `dist/v2/index.js`.

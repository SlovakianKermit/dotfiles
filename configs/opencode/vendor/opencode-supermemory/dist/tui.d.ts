/** @jsxImportSource @opentui/solid */
/**
 * TUI plugin for both OpenCode generations, resolved as `opencode-supermemory/tui`.
 *
 * OpenCode V1 calls `tui()` (registered through `~/.config/opencode/tui.jsonc`);
 * OpenCode 2 calls `setup()` (loaded automatically next to the server plugin).
 * Both keep a persistent `◪ supermemory` footer: blue while a session is
 * running, otherwise the latest recall or save activity. OpenCode 2 also
 * renders the server's activity notices as toasts here.
 */
import type { TuiPlugin as V1TuiPlugin } from "@opencode-ai/plugin/tui";
import type { Plugin as TuiPlugin } from "@opencode/plugin/tui";
declare const plugin: TuiPlugin.Definition & {
    tui: V1TuiPlugin;
};
export default plugin;
//# sourceMappingURL=tui.d.ts.map
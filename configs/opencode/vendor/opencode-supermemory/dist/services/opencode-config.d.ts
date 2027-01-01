/** OpenCode V1 reads the singular `plugin` array. */
export declare const V1_PLUGIN_ENTRY = "opencode-supermemory@latest";
/**
 * OpenCode 2 reads the plural `plugins` array and resolves the package's
 * `./server` export (falling back to the root), so the bare package name is
 * enough. Leaving the version unpinned lets `opencode plugin update` work.
 */
export declare const V2_PLUGIN_ENTRY = "opencode-supermemory";
export declare const PACKAGE_NAME = "opencode-supermemory";
export { RECALL_PERMISSION } from "./opencode-permissions.js";
export interface OpenCodeConfigEditResult {
    content: string;
    changed: boolean;
    warnings: string[];
}
export interface OpenCodeRegistration {
    v1: boolean;
    v2: boolean;
    recallAllowed: boolean;
    recallDenied: boolean;
}
/**
 * OpenCode V1 loads TUI plugins from the `plugin` array of `tui.jsonc`. Adds
 * the package there so the persistent footer appears; OpenCode 2 finds the
 * `./tui` export on its own.
 */
export declare function editOpenCodeTuiConfig(rawContent: string): OpenCodeConfigEditResult;
export declare function readOpenCodeTuiRegistration(content: string): boolean;
type JsonObject = Record<string, unknown>;
export declare function parseOpenCodeConfig(content: string): JsonObject;
/**
 * Any entry that refers to this package counts as registered, including local
 * `file:` checkouts and pinned versions, so the installer never adds a second
 * copy next to a development install.
 */
export declare function isSupermemoryPluginEntry(value: unknown): boolean;
export declare function readOpenCodeRegistration(content: string): OpenCodeRegistration;
/**
 * Adds the OpenCode V1 and OpenCode 2 plugin entries without rewriting
 * unrelated JSONC. Existing entries (including local checkouts) are kept, and
 * an explicit recall deny is respected.
 */
export declare function editOpenCodeConfig(rawContent: string): OpenCodeConfigEditResult;
//# sourceMappingURL=opencode-config.d.ts.map
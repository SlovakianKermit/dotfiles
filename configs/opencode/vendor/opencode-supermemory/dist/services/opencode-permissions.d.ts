/**
 * OpenCode 2 permission rule that lets the read-only `supermemory_recall` tool
 * run without prompting. Kept dependency-free so the server plugin bundle does
 * not pull in the JSONC editor used by the installer.
 */
export declare const RECALL_PERMISSION: {
    readonly action: "supermemory_recall";
    readonly resource: "*";
    readonly effect: "allow";
};
//# sourceMappingURL=opencode-permissions.d.ts.map
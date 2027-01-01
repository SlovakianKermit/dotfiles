/**
 * Pure helpers for the persistent `◪ supermemory` footer shared by the OpenCode
 * V1 and OpenCode 2 TUI plugins. Kept free of JSX so they can be unit tested.
 */
export declare const STATUS_PREFIX = "\u25EA supermemory \u00B7 ";
export declare const STATUS_LABEL = "\u25EA supermemory";
/** Idle with no activity yet shows just the label, without a suffix. */
export declare const DEFAULT_STATUS_ACTIVITY = "";
export interface RecallActivity {
    count: number;
    tokens: number;
}
/**
 * Reads recall activity from an OpenCode V1 message part: either the metadata
 * the server plugin attaches to direct-recall parts, or the recalled context
 * text itself for older plugin builds.
 */
export declare function getRecallActivity(part: unknown): RecallActivity | null;
export declare function recallLabel(activity: RecallActivity): string;
/** Strips the shared notice prefix so the footer shows only the activity. */
export declare function activityLabel(message: string): string;
export declare function statusText(running: boolean, activity: string): string;
//# sourceMappingURL=tui-status.d.ts.map
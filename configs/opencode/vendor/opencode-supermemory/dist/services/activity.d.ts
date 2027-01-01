import type { PluginInput } from "@opencode-ai/plugin";
import type { UpdateInfo } from "./version-check.js";
export type ActivityVariant = "info" | "success" | "warning" | "error";
export type ActivityKind = "recalling" | "recalled" | "recall-unavailable" | "saved" | "update-available";
/** A user-facing notice about Supermemory activity, independent of the UI. */
export interface MemoryActivityNotice {
    kind: ActivityKind;
    title: string;
    message: string;
    variant: ActivityVariant;
    duration: number;
}
export interface MemoryActivityReporter {
    recalling(query?: string): void;
    recalled(count: number, tokens: number): void;
    recallUnavailable(): void;
    saved(): void;
    updateAvailable(info: UpdateInfo): void;
}
export declare const ACTIVITY_TITLE = "Supermemory";
/**
 * Builds reporters on top of any notice sink, so OpenCode V1 (TUI toasts) and
 * OpenCode 2 (plugin RPC events rendered by the TUI plugin) show the same text.
 */
export declare function createMemoryActivityReporterFromSink(show: (notice: MemoryActivityNotice) => void): MemoryActivityReporter;
interface ToastClient {
    tui: {
        showToast: PluginInput["client"]["tui"]["showToast"];
    };
}
/** OpenCode V1 reporter: native TUI toasts via the SDK client. */
export declare function createMemoryActivityReporter(client: ToastClient): MemoryActivityReporter;
export {};
//# sourceMappingURL=activity.d.ts.map
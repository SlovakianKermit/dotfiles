import type { Plugin } from "@opencode/plugin";
import type { SessionHooks } from "@opencode/plugin/promise/session";
import { CONFIG } from "../config.js";
import { type CaptureTurn } from "../services/capture.js";
import { type SupermemoryClient } from "../services/client.js";
import { log } from "../services/logger.js";
import { executeSupermemoryTool, type SupermemoryToolArgs } from "../services/memory-tool.js";
import { getTags } from "../services/tags.js";
import { type UpdateInfo } from "../services/version-check.js";
export type V2Context = Plugin.Context;
type SessionContextEvent = SessionHooks["context"];
export type RequestMessage = SessionContextEvent["messages"][number];
export declare const SUPERMEMORY_TOOL_NAME = "supermemory";
export declare const SUPERMEMORY_RECALL_TOOL_NAME = "supermemory_recall";
export declare const MEMORY_NUDGE_MESSAGE = "[MEMORY TRIGGER DETECTED]\nThe user wants you to remember something. You MUST use the `supermemory` tool with `mode: \"add\"` to save this information.\n\nExtract the key information the user wants remembered and save it as a concise, searchable memory.\n- Use `scope: \"project\"` for project-specific preferences (e.g., \"run lint with tests\")\n- Use `scope: \"user\"` for personal preferences in this project (e.g., \"prefers concise responses\")\n- Choose an appropriate `type`: \"preference\", \"project-config\", \"learned-pattern\", etc.\n\nDO NOT skip this step. The user explicitly asked you to remember.";
export declare const SUPERMEMORY_TOOL_INPUT: {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: {
        readonly mode: {
            readonly type: "string";
            readonly enum: readonly ["add", "search", "profile", "list", "forget", "help"];
        };
        readonly content: {
            readonly type: "string";
        };
        readonly query: {
            readonly type: "string";
        };
        readonly type: {
            readonly type: "string";
            readonly enum: readonly ["project-config", "architecture", "error-solution", "preference", "learned-pattern", "conversation"];
        };
        readonly scope: {
            readonly type: "string";
            readonly enum: readonly ["user", "project"];
        };
        readonly memoryId: {
            readonly type: "string";
        };
        readonly limit: {
            readonly type: "number";
        };
    };
};
export declare const SUPERMEMORY_RECALL_INPUT: {
    readonly type: "object";
    readonly additionalProperties: false;
    readonly properties: {
        readonly mode: {
            readonly type: "string";
            readonly enum: readonly ["search"];
        };
        readonly query: {
            readonly type: "string";
        };
        readonly scope: {
            readonly type: "string";
            readonly enum: readonly ["user", "project"];
        };
        readonly limit: {
            readonly type: "number";
        };
    };
    readonly required: readonly ["query"];
};
type RuntimeMemoryClient = Pick<SupermemoryClient, "addMemory" | "ingestConversation" | "getProfileScoped" | "searchMemoriesForRecall" | "searchMemoriesScoped" | "searchMemoriesMany" | "listMemoriesScoped" | "deleteMemory">;
type RuntimeConfig = Pick<typeof CONFIG, "recallMode" | "injectProfile" | "captureEveryNTurns" | "compactionEnabled" | "keywordPatterns" | "maxProjectMemories">;
export interface V2RuntimeDependencies {
    configured: boolean;
    config: RuntimeConfig;
    memoryClient: RuntimeMemoryClient;
    executeTool: typeof executeSupermemoryTool;
    resolveTags: typeof getTags;
    logger: typeof log;
    checkUpdate: () => Promise<UpdateInfo | null>;
}
/** Minimal shape of an OpenCode 2 event as read from `ctx.event.subscribe()`. */
export interface V2Event {
    id?: string;
    type: string;
    data?: Record<string, unknown>;
}
/** Minimal shape of a persisted OpenCode 2 transcript message. */
export interface TranscriptMessage {
    id: string;
    type: string;
    text?: string;
    finish?: string;
    content?: ReadonlyArray<{
        type: string;
        text?: string;
    }>;
}
interface Injection {
    start: string[];
    end: string[];
}
export declare function detectMemoryKeyword(text: string, patterns?: readonly string[]): boolean;
/**
 * OpenCode 2 exposes the search-only `supermemory_recall` helper, so the
 * advisory directive points the model at it instead of the full tool.
 */
export declare function buildV2RecallDirective(directive?: string): string;
export declare function extractMessageText(message: {
    content: ReadonlyArray<unknown>;
}): string;
/**
 * Adds plugin context to the outgoing copy of the latest user message. Hook
 * messages are request-local, so the same injection is re-applied on every
 * model call for the same prompt (including tool continuations).
 */
export declare function applyInjection(messages: RequestMessage[], message: RequestMessage, injection: Injection): void;
/**
 * Groups an OpenCode 2 transcript into completed user/assistant turns using
 * the same rules as the V1 capture hook: synthetic and system messages are
 * ignored, `<private>` content is redacted, and a fully private prompt hides
 * its whole turn.
 */
export declare function buildTranscriptTurns(messages: ReadonlyArray<TranscriptMessage>): CaptureTurn[];
/**
 * Merges freshly read turns into the session's cumulative turn list. The
 * transcript OpenCode returns may shrink after compaction, so turn positions
 * (and therefore capture IDs) are anchored to the first time a turn was seen.
 */
export declare function mergeTurns(existing: CaptureTurn[], index: Map<string, number>, incoming: CaptureTurn[]): CaptureTurn[];
export declare class EventDeduper {
    #private;
    constructor(limit?: number);
    hasSeen(id: string | undefined): boolean;
}
export declare class V2Runtime {
    #private;
    constructor(ctx: V2Context, options?: Partial<V2RuntimeDependencies>, isOwner?: () => boolean);
    get active(): boolean;
    get trackedSessionCount(): number;
    register(): Promise<void>;
    executeTool(args: SupermemoryToolArgs, sessionID: string): Promise<string>;
    executeRecallTool(args: SupermemoryToolArgs, sessionID: string): Promise<string>;
    handleToolBefore(tool: string, input: unknown): void;
    handleToolAfter(tool: string, output: string): void;
    handleContext(event: {
        sessionID: string;
        messages: RequestMessage[];
    }): Promise<void>;
    handleCompaction(event: {
        sessionID: string;
        system: Array<{
            type: "text";
            text: string;
        }>;
    }): Promise<void>;
    handleEvent(event: V2Event): Promise<void>;
    /** Waits for background capture and summary work; used by tests and shutdown. */
    idle(): Promise<void>;
    cleanup(): void;
}
/**
 * Starts the OpenCode 2 runtime. Only one instance is active per process, so a
 * hot-reloaded plugin replaces (and cleans up) the previous generation.
 */
export declare function setupV2(ctx: V2Context, options?: Partial<V2RuntimeDependencies>): Promise<() => void>;
export {};
//# sourceMappingURL=runtime.d.ts.map
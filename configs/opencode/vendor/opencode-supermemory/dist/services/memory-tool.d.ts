import type { MemoryScope, MemoryType } from "../types/index.js";
import { type SupermemoryClient } from "./client.js";
import type { ResolvedTags } from "./tags.js";
export declare const SUPERMEMORY_TOOL_DESCRIPTION = "Manage and query the Supermemory persistent memory system. Use 'search' to find relevant memories, 'add' to store new knowledge, 'profile' to view user profile, 'list' to see recent memories, 'forget' to remove a memory.";
export declare const SUPERMEMORY_RECALL_TOOL_DESCRIPTION = "Search saved Supermemory context for this repository and user. This least-privilege helper only accepts search operations.";
export declare const MEMORY_TOOL_MODES: readonly ["add", "search", "profile", "list", "forget", "help"];
export declare const MEMORY_TOOL_TYPES: readonly ["project-config", "architecture", "error-solution", "preference", "learned-pattern", "conversation"];
export declare const MEMORY_TOOL_SCOPES: readonly ["user", "project"];
export interface SupermemoryToolArgs {
    mode?: string;
    content?: string;
    query?: string;
    type?: MemoryType;
    scope?: MemoryScope;
    memoryId?: string;
    limit?: number;
}
export type MemoryToolClient = Pick<SupermemoryClient, "addMemory" | "searchMemoriesScoped" | "searchMemoriesMany" | "getProfileScoped" | "listMemoriesScoped" | "deleteMemory">;
export interface MemoryToolOptions {
    memoryClient?: MemoryToolClient;
    configured?: boolean;
    /** Called after a memory is stored through the tool. */
    onSaved?: () => void;
}
/**
 * Shared implementation of the `supermemory` tool used by both the OpenCode V1
 * plugin and the OpenCode 2 server plugin, so both generations behave alike.
 */
export declare function executeSupermemoryTool(args: SupermemoryToolArgs, tags: ResolvedTags, options?: MemoryToolOptions): Promise<string>;
export declare function formatSearchResults(query: string, scope: string | undefined, results: {
    results?: Array<{
        id?: string;
        memory?: string;
        chunk?: string;
        content?: string;
        text?: string;
        context?: unknown;
        similarity?: number;
        score?: number;
        title?: string;
        filepath?: string;
        metadata?: Record<string, unknown> | null;
    }>;
}, limit?: number): string;
//# sourceMappingURL=memory-tool.d.ts.map
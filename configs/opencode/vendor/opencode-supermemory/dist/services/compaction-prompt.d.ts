export declare const COMPACTION_CONTEXT_MARKER = "[SUPERMEMORY COMPACTION CONTEXT]";
/**
 * Bounds the project memories injected into a compaction prompt so a large
 * memory store cannot crowd out the transcript being summarized.
 */
export declare function fitProjectMemories(memories: string[]): string[];
export declare function createCompactionPrompt(projectMemories: string[]): string;
//# sourceMappingURL=compaction-prompt.d.ts.map
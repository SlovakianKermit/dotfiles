import type { SearchResponse } from "./client.js";
import { type RecallHit } from "./recall-results.js";
export declare const DIRECT_RECALL_TIMEOUT_MS = 3000;
export declare const MAX_RECALL_QUERY_CHARS = 500;
export declare const DEFAULT_RECALL_DIRECTIVE = "<supermemory-recall>\nBefore responding, silently decide whether recalling saved memory (past sessions, decisions, conventions, the user's preferences) would materially improve your answer to THIS message. Reason first \u2014 don't search reflexively, and don't narrate the decision.\n\nRecall \u2014 by calling the `supermemory` tool with `mode: \"search\"` \u2014 when the message:\n- refers to earlier work or decisions (\"the auth flow\", \"like we did\", \"continue\", \"the bug from before\")\n- touches an area where saved conventions, patterns, or preferences likely exist\n- is ambiguous in a way past context would resolve\n\nSkip recall when the message is self-contained, trivial, a greeting/meta, fully answerable from the current conversation, or you already recalled the relevant context this session and the topic hasn't shifted.\n\nCadence is per-message: it's fine to recall on several turns in a row, and fine to never recall in a session. When you do recall, run it before answering and fold the results into your response.\n</supermemory-recall>";
export declare function buildRecallDirective(): string;
export declare function prepareRecallQuery(prompt: string): string | null;
export declare class RecallSessionCache {
    private readonly maxHashes;
    private readonly sessions;
    constructor(maxHashes?: number);
    private getState;
    private rememberHash;
    rememberTexts(sessionID: string, texts: Iterable<string>): void;
    takeFresh(sessionID: string, hits: RecallHit[]): RecallHit[];
    delete(sessionID: string): void;
    clear(): void;
}
export interface DirectRecallResult {
    context: string;
    status: "skipped" | "empty" | "recalled" | "unavailable";
    count: number;
    tokens: number;
}
export declare function buildDirectRecallResult(options: {
    prompt: string;
    sessionID: string;
    cache: RecallSessionCache;
    search: (query: string) => Promise<SearchResponse>;
    suppressTexts?: Iterable<string> | Promise<Iterable<string>>;
}): Promise<DirectRecallResult>;
export declare function buildDirectRecallContext(options: Parameters<typeof buildDirectRecallResult>[0]): Promise<string>;
//# sourceMappingURL=recall.d.ts.map
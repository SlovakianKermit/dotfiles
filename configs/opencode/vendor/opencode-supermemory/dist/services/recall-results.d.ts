import type { SearchResultItem } from "./client.js";
export declare const MIN_RECALL_SIMILARITY = 0.55;
export declare const MAX_RECALL_RESULTS = 5;
export declare const MAX_RECALL_HIT_CHARS = 300;
export interface RecallHit {
    result: SearchResultItem;
    text: string;
    similarity?: number;
    title?: string;
    filepath?: string;
}
export declare function getRecallResultText(result: SearchResultItem): string;
export declare function normalizeRecallResult(result: SearchResultItem, maxHitChars?: number): RecallHit | null;
export declare function normalizeRecallResults(results: SearchResultItem[], options?: {
    limit?: number;
    minSimilarity?: number;
    maxHitChars?: number;
}): RecallHit[];
export declare function formatRecallHit(hit: RecallHit): string;
//# sourceMappingURL=recall-results.d.ts.map
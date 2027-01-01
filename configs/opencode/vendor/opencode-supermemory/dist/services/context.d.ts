import type { ProfileResponse, SearchResultItem } from "./client.js";
interface MemoriesResponseMinimal {
    results?: SearchResultItem[];
}
export declare function getInjectedProfileFactTexts(profile: ProfileResponse | null, maxItems?: number): string[];
export declare function formatContextForPrompt(profile: ProfileResponse | null, userMemories: MemoriesResponseMinimal, projectMemories: MemoriesResponseMinimal): string;
export {};
//# sourceMappingURL=context.d.ts.map
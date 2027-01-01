import type { ConversationMessage, MemoryType } from "../types/index.js";
export interface MemoryRequestOptions {
    timeoutMs?: number;
}
export type MemoryScope = "personal" | "project";
export interface SearchResultItem {
    id?: string;
    memory?: string;
    content?: string;
    chunk?: string;
    text?: string;
    context?: unknown;
    score?: number;
    similarity?: number;
    title?: string;
    filepath?: string;
    updatedAt?: string;
    metadata?: Record<string, unknown> | null;
    containerTag?: string;
}
export interface SearchResponse {
    success: boolean;
    results?: SearchResultItem[];
    total?: number;
    timing?: number;
    error?: string;
}
export interface ProfileResponse {
    success: boolean;
    profile: {
        static: string[];
        dynamic: string[];
    } | null;
    searchResults?: {
        results: SearchResultItem[];
        total: number;
        timing?: number;
    };
    error?: string;
}
export interface ListMemoryItem {
    id: string;
    summary?: string | null;
    content?: string | null;
    title?: string | null;
    metadata?: Record<string, unknown> | null;
    createdAt?: string;
    updatedAt?: string;
    [key: string]: unknown;
}
export interface ListResponse {
    success: boolean;
    memories: ListMemoryItem[];
    pagination: {
        currentPage: number;
        totalItems: number;
        totalPages: number;
    };
    error?: string;
}
export declare class SupermemoryClient {
    private client;
    private formatConversationMessage;
    private formatConversationTranscript;
    private getClient;
    searchMemories(query: string, containerTag: string, scope?: MemoryScope, options?: MemoryRequestOptions): Promise<SearchResponse>;
    searchMemoriesMany(query: string, containerTags: string[], options?: MemoryRequestOptions): Promise<SearchResponse>;
    searchMemoriesScoped(query: string, canonicalTag: string, containerTags: string[], scope: MemoryScope, options?: MemoryRequestOptions): Promise<SearchResponse>;
    searchMemoriesForRecall(query: string, canonicalTag: string, personalTags: string[], projectTags: string[], options?: MemoryRequestOptions): Promise<SearchResponse>;
    getProfile(containerTag: string, query?: string, scope?: MemoryScope, options?: MemoryRequestOptions): Promise<ProfileResponse>;
    getProfileMany(containerTags: string[], query?: string, options?: MemoryRequestOptions): Promise<ProfileResponse>;
    getProfileScoped(canonicalTag: string, containerTags: string[], scope: MemoryScope, query?: string, options?: MemoryRequestOptions): Promise<ProfileResponse>;
    addMemory(content: string, containerTag: string, metadata?: {
        type?: MemoryType;
        tool?: string;
        [key: string]: unknown;
    }, options?: {
        customId?: string;
        entityContext?: string;
        timeoutMs?: number;
    }): Promise<{
        id: string;
        status: string;
        success: true;
        error?: undefined;
    } | {
        success: false;
        error: string;
    }>;
    deleteMemory(memoryId: string, containerTags?: string[]): Promise<{
        success: true;
        error?: undefined;
    } | {
        success: false;
        error: string;
    }>;
    listMemories(containerTag: string, limit?: number, scope?: MemoryScope): Promise<ListResponse>;
    listMemoriesMany(containerTags: string[], limit?: number): Promise<ListResponse>;
    listMemoriesScoped(canonicalTag: string, containerTags: string[], scope: MemoryScope, limit?: number): Promise<ListResponse>;
    ingestConversation(conversationId: string, messages: ConversationMessage[], containerTags: string[], metadata?: Record<string, string | number | boolean>, options?: {
        defaultEntityContext?: string;
        entityContextByContainerTag?: Record<string, string>;
        customId?: string;
        timeoutMs?: number;
    }): Promise<{
        success: false;
        error: string;
    } | {
        storedMemoryIds: string[];
        id: string;
        conversationId: string;
        status: string;
        success: true;
        error?: undefined;
    }>;
}
export declare const supermemoryClient: SupermemoryClient;
//# sourceMappingURL=client.d.ts.map
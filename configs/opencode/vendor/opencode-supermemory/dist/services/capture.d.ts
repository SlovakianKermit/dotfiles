import type { Part } from "@opencode-ai/sdk";
import type { ConversationMessage } from "../types/index.js";
import type { ResolvedTags } from "./tags.js";
export declare const AUTOMATIC_CAPTURE_TIMEOUT_MS = 3000;
interface CaptureMessageInfo {
    id: string;
    role: string;
    sessionID?: string;
    finish?: string;
    summary?: unknown;
}
export interface SessionMessage {
    info: CaptureMessageInfo;
    parts?: Part[];
}
export interface CaptureTurn {
    id: string;
    messages: ConversationMessage[];
}
export interface CaptureBatch {
    startTurn: number;
    endTurn: number;
    turns: CaptureTurn[];
}
interface CaptureContext {
    directory: string;
    client: {
        session: {
            messages: (params: {
                path: {
                    id: string;
                };
                query: {
                    directory: string;
                };
            }) => Promise<{
                data?: SessionMessage[];
                error?: unknown;
            } | SessionMessage[]>;
        };
    };
}
interface ConversationWriter {
    ingestConversation: (conversationId: string, messages: ConversationMessage[], containerTags: string[], metadata?: Record<string, string | number | boolean>, options?: {
        defaultEntityContext?: string;
        customId?: string;
        timeoutMs?: number;
    }) => Promise<{
        success: boolean;
        error?: string;
    }>;
}
export interface CaptureOptions {
    captureEveryNTurns?: number;
    memoryClient?: ConversationWriter;
    onSaved?: () => void;
}
export declare function buildCaptureTurns(messages: SessionMessage[]): CaptureTurn[];
export declare function buildCadenceBatches(turns: CaptureTurn[], captureEveryNTurns: number): CaptureBatch[];
export declare function buildSessionEndBatch(turns: CaptureTurn[], captureEveryNTurns: number): CaptureBatch | null;
export declare function getCaptureId(sessionID: string, batch: CaptureBatch): string;
export declare function createCaptureHook(ctx: CaptureContext, tags: ResolvedTags, options?: CaptureOptions): {
    event({ event }: {
        event: {
            type: string;
            properties?: unknown;
        };
    }): Promise<void>;
};
export {};
//# sourceMappingURL=capture.d.ts.map
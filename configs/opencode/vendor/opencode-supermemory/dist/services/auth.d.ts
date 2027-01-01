export declare const CREDENTIALS_FILE: string;
export interface Credentials {
    apiKey: string;
    apiBaseUrl?: string;
    createdAt: string;
}
export declare function loadCredentials(): Credentials | null;
export declare function saveCredentials(apiKey: string, apiBaseUrl?: string): void;
export declare function clearCredentials(): boolean;
export interface AuthResult {
    success: boolean;
    apiKey?: string;
    error?: string;
}
export declare function startAuthFlow(timeoutMs?: number): Promise<AuthResult>;
//# sourceMappingURL=auth.d.ts.map
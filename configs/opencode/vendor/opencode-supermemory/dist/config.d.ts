export { PLUGIN_VERSION } from "./version.js";
export declare const DEFAULT_BASE_URL = "https://api.supermemory.ai";
export type RecallMode = "direct" | "advisory" | "off";
export declare const SUPERMEMORY_API_KEY: string | undefined;
export declare function getApiBaseUrl(): string;
export declare const CONFIG_FILE: string | undefined;
export declare const CONFIG: {
    similarityThreshold: number;
    maxMemories: number;
    maxProjectMemories: number;
    maxProfileItems: number;
    injectProfile: boolean;
    containerTagPrefix: string;
    userContainerTag: string | undefined;
    projectContainerTag: string | undefined;
    filterPrompt: string;
    keywordPatterns: string[];
    compactionThreshold: number;
    compactionEnabled: boolean;
    autoRecallEveryPrompt: boolean;
    recallMode: RecallMode;
    captureEveryNTurns: number;
    recallDirective: string | null;
};
export declare function isConfigured(): boolean;
export declare function getRecallConfig(): {
    directive: string | null;
    mode: RecallMode;
};
export declare function writeInstallDefaults(isExistingInstall: boolean): void;
//# sourceMappingURL=config.d.ts.map
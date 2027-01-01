export declare function normalizeGitRemote(remoteUrl: string): string | null;
export declare function sanitizeRepoName(name: string): string;
export declare function getProjectIdentity(directory: string): string;
export declare function getGeneratedProjectTag(directory: string): string;
export declare function getLegacyGeneratedProjectTag(directory: string): string;
export declare function getProjectTag(directory: string): string;
export declare function getUserTag(directory?: string): string;
export declare function getProjectName(directory: string): string;
export declare function getLegacyOpenCodeUserTags(directory: string): string[];
export declare function getLegacyOpenCodeProjectTags(directory: string): string[];
export declare function getLegacyCursorUserTags(directory: string): string[];
export declare function getLegacyCursorProjectTags(directory: string): string[];
export declare function getPersonalReadTags(directory: string): string[];
export declare function getProjectReadTags(directory: string): string[];
export declare function getAllReadTags(directory: string): string[];
export interface ResolvedTags {
    canonical: string;
    user: string;
    project: string;
    projectId: string;
    projectName: string;
    personalReads: string[];
    projectReads: string[];
    allReads: string[];
}
export declare function getTags(directory: string): ResolvedTags;
//# sourceMappingURL=tags.d.ts.map
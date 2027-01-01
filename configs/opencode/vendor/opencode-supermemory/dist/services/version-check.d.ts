export interface UpdateInfo {
    currentVersion: string;
    latestVersion: string;
    updateCommand: string;
}
export declare function checkNpmUpdate(packageName: string, currentVersion: string, updateCommand: string): Promise<UpdateInfo | null>;
export declare function formatUpdateNotice(info: UpdateInfo): string;
//# sourceMappingURL=version-check.d.ts.map
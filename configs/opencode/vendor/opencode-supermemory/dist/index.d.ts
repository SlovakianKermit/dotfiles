import type { Plugin } from "@opencode-ai/plugin";
export declare const MEMORY_NUDGE_MESSAGE = "[MEMORY TRIGGER DETECTED]\nThe user wants you to remember something. You MUST use the `supermemory` tool with `mode: \"add\"` to save this information.\n\nExtract the key information the user wants remembered and save it as a concise, searchable memory.\n- Use `scope: \"project\"` for project-specific preferences (e.g., \"run lint with tests\")\n- Use `scope: \"user\"` for personal preferences in this project (e.g., \"prefers concise responses\")\n- Choose an appropriate `type`: \"preference\", \"project-config\", \"learned-pattern\", etc.\n\nDO NOT skip this step. The user explicitly asked you to remember.";
export declare const UPDATE_COMMAND = "bunx opencode-supermemory@latest install";
/**
 * OpenCode V1 plugin. OpenCode 2 loads the `opencode-supermemory/server`
 * entry instead; both share the services under `src/services`.
 */
export declare const SupermemoryPlugin: Plugin;
//# sourceMappingURL=index.d.ts.map
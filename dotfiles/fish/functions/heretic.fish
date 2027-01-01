function heretic --description "OpenCode with local GLM-4.7-Flash-Heretic, isolated history, no Supermemory"
    set -lx OPENCODE_DB opencode-local.db
    set -lx OPENCODE_DISABLE_SUPERMEMORY 1
    set -lx OPENCODE_CONFIG_CONTENT '{"model":"local/glm-4.7-flash-heretic","policies":[{"action":"provider.use","resource":"*","effect":"deny"},{"action":"provider.use","resource":"local","effect":"allow"}]}'
    opencode --standalone $argv
end

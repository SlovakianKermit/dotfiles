function heretic --description "OpenCode with local GLM-4.7-Flash-Heretic, isolated history, no Supermemory"
    function __heretic_unload --on-signal INT --on-signal TERM --on-signal HUP --on-event fish_exit
        for m in (curl -s -m 2 http://127.0.0.1:11434/api/ps | jq -r '.models[]?.name // empty' 2>/dev/null)
            curl -s -m 5 http://127.0.0.1:11434/api/generate \
                -H 'Content-Type: application/json' \
                -d "{\"model\":\"$m\",\"keep_alive\":0}" >/dev/null 2>&1
        end
        functions -e __heretic_unload
    end

    set -lx OPENCODE_DB opencode-local.db
    set -lx OPENCODE_DISABLE_SUPERMEMORY 1
    set -lx OPENCODE_CONFIG_CONTENT '{"model":"local/glm-4.7-flash-heretic","policies":[{"action":"provider.use","resource":"*","effect":"deny"},{"action":"provider.use","resource":"local","effect":"allow"}]}'
    opencode --standalone $argv
    set -l rc $status
    functions -q __heretic_unload; and __heretic_unload
    return $rc
end

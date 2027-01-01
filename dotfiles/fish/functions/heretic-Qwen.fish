function heretic-Qwen --description "OpenCode with local Qwen3.8-27B-Heretic, isolated history, no Supermemory"
    function __heretic_Qwen_unload --on-signal INT --on-signal TERM --on-signal HUP --on-event fish_exit
        curl -s -m 5 http://127.0.0.1:11434/api/generate \
            -H 'Content-Type: application/json' \
            -d '{"model":"hf.co/0bserverx/Qwen3.8-27B-Heretic-Abliterated-Uncensored-GGUF:RVN-Q3_K_M.gguf","keep_alive":0}' >/dev/null 2>&1
        functions -e __heretic_Qwen_unload
    end

    set -lx OPENCODE_DB opencode-local.db
    set -lx OPENCODE_DISABLE_SUPERMEMORY 1
    set -lx OPENCODE_CONFIG_CONTENT '{"model":"local/qwen3.8-27b-heretic","policies":[{"action":"provider.use","resource":"*","effect":"deny"},{"action":"provider.use","resource":"local","effect":"allow"}]}'
    opencode --standalone $argv
    set -l rc $status
    functions -q __heretic_Qwen_unload; and __heretic_Qwen_unload
    return $rc
end

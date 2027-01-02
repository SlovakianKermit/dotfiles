function heretic-Ajax --description "OpenCode with local Ajax 9B Q4 via llama-server, minimal prompt overhead, isolated history"
    set -l model_dir $HOME/.local/share/ajax-9b
    set -l model $model_dir/ajax-base-Q4_K_M.gguf
    set -l adapter $model_dir/ajax-adapter-f32.gguf
    set -l port 8080
    set -l logfile /tmp/opencode/ajax-llama.log

    if not test -f $model
        echo "Missing $model" >&2
        return 1
    end
    if not test -f $adapter
        echo "Missing $adapter" >&2
        return 1
    end

    mkdir -p /tmp/opencode

    function __heretic_Ajax_cleanup --on-signal INT --on-signal TERM --on-signal HUP --on-event fish_exit
        if set -q __heretic_Ajax_pid
            kill $__heretic_Ajax_pid 2>/dev/null
            wait $__heretic_Ajax_pid 2>/dev/null
            set -e __heretic_Ajax_pid
        end
        functions -e __heretic_Ajax_cleanup
    end

    llama-server \
        --model $model \
        --lora $adapter \
        --alias ajax-9b-q4 \
        --jinja \
        --no-mmproj \
        -ngl 99 \
        -c 65536 \
        --temp 1.0 \
        --spec-type draft-mtp \
        --spec-draft-n-max 3 \
        --host 127.0.0.1 \
        --port $port \
        >$logfile 2>&1 &
    set -g __heretic_Ajax_pid $last_pid

    set -l ready 0
    for i in (seq 1 120)
        if not kill -0 $__heretic_Ajax_pid 2>/dev/null
            echo "llama-server exited during startup:" >&2
            tail -n 30 $logfile >&2
            functions -e __heretic_Ajax_cleanup
            return 1
        end
        if curl -fsS -m 1 http://127.0.0.1:$port/health >/dev/null 2>&1
            set ready 1
            break
        end
        sleep 1
    end

    if test $ready -eq 0
        echo "Timed out waiting for llama-server on port $port; see $logfile" >&2
        __heretic_Ajax_cleanup
        return 1
    end

    set -lx XDG_CONFIG_HOME $HOME/.config/opencode-ajax
    set -lx OPENCODE_DB opencode-local.db
    set -lx OPENCODE_DISABLE_SUPERMEMORY 1
    set -lx OPENCODE_DISABLE_PROJECT_CONFIG 1
    set -lx OPENCODE_DISABLE_CLAUDE_CODE 1
    /usr/bin/opencode --standalone $argv
    set -l rc $status

    __heretic_Ajax_cleanup
    return $rc
end

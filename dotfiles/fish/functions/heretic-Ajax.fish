function heretic-Ajax --description "OpenCode with local Ajax 9B Q4 via llama-server, read-only research tools, isolated history"
    set -l model_dir $HOME/.local/share/ajax-9b
    set -l model $model_dir/ajax-base-Q4_K_M.gguf
    set -l adapter $model_dir/ajax-adapter-f32.gguf
    set -l port 8080
    set -l logfile /tmp/opencode/ajax-llama.log
    set -l searx_url http://127.0.0.1:8888

    if not test -f $model
        echo "Missing $model" >&2
        return 1
    end
    if not test -f $adapter
        echo "Missing $adapter" >&2
        return 1
    end

    mkdir -p /tmp/opencode

    set -g __heretic_Ajax_pid ""
    set -g __heretic_Ajax_searxng_started 0
    set -g __heretic_Ajax_cleaned 0
    set -g __heretic_Ajax_signal 0

    # Signal-safe handler: only flag and signal the model server. Cleanup runs
    # outside the handler where waiting/loops are safe.
    function __heretic_Ajax_on_signal --on-signal INT --on-signal TERM --on-signal HUP --on-event fish_exit
        set -g __heretic_Ajax_signal 1
        if set -q __heretic_Ajax_pid; and test -n "$__heretic_Ajax_pid"
            kill -TERM $__heretic_Ajax_pid 2>/dev/null
        end
    end

    function __heretic_Ajax_cleanup
        functions -e __heretic_Ajax_on_signal 2>/dev/null
        if test "$__heretic_Ajax_cleaned" = 1
            return
        end
        set -g __heretic_Ajax_cleaned 1

        if set -q __heretic_Ajax_pid; and test -n "$__heretic_Ajax_pid"
            kill -TERM $__heretic_Ajax_pid 2>/dev/null
            for i in (seq 1 50)
                if not kill -0 $__heretic_Ajax_pid 2>/dev/null
                    break
                end
                sleep 0.1
            end
            if kill -0 $__heretic_Ajax_pid 2>/dev/null
                kill -KILL $__heretic_Ajax_pid 2>/dev/null
            end
            wait $__heretic_Ajax_pid 2>/dev/null
            set -g __heretic_Ajax_pid ""
        end

        if test "$__heretic_Ajax_searxng_started" = 1
            systemctl --user stop searxng.service 2>/dev/null
            set -g __heretic_Ajax_searxng_started 0
        end

        functions -e __heretic_Ajax_cleanup
    end

    # Clean up / refuse to start on a stale server occupying the port.
    set -l port_listeners (ss -H -ltn "sport = :$port" 2>/dev/null)
    if test -n "$port_listeners"
        set -l pids (ss -H -ltnp "sport = :$port" 2>/dev/null | string match -ra 'pid=([0-9]+)' | string replace -ra '.*pid=([0-9]+).*' '$1' | sort -u)
        set -l can_kill 1
        if test (count $pids) -eq 0
            set can_kill 0
        end
        for p in $pids
            set -l comm (ps -o comm= -p $p 2>/dev/null | string trim)
            if test "$comm" != llama-server
                set can_kill 0
            end
        end
        if test $can_kill -eq 1
            echo "Cleaning up stale llama-server on port $port (pid $pids)..." >&2
            kill -TERM $pids 2>/dev/null
            for i in (seq 1 50)
                set port_listeners (ss -H -ltn "sport = :$port" 2>/dev/null)
                if test -z "$port_listeners"
                    break
                end
                sleep 0.1
            end
            set port_listeners (ss -H -ltn "sport = :$port" 2>/dev/null)
            if test -n "$port_listeners"
                kill -KILL $pids 2>/dev/null
                sleep 0.2
            end
        end
        set port_listeners (ss -H -ltn "sport = :$port" 2>/dev/null)
        if test -n "$port_listeners"
            echo "Port $port is already in use by another process:" >&2
            ss -H -ltnp "sport = :$port" >&2
            echo "Stop it or change the port before starting heretic-Ajax." >&2
            functions -e __heretic_Ajax_on_signal 2>/dev/null
            functions -e __heretic_Ajax_cleanup 2>/dev/null
            return 1
        end
    end

    # Start SearXNG in parallel with llama-server if it is not already running.
    if not systemctl --user is-active --quiet searxng.service 2>/dev/null
        set -g __heretic_Ajax_searxng_started 1
        systemctl --user start --no-block searxng.service 2>/dev/null
    end

    llama-server \
        --model $model \
        --lora $adapter \
        --alias ajax-9b-q4 \
        --jinja \
        --no-mmproj \
        -ngl 99 \
        -c 131072 \
        --temp 1.0 \
        --spec-type draft-mtp \
        --spec-draft-n-max 3 \
        --host 127.0.0.1 \
        --port $port \
        >$logfile 2>&1 &
    set -g __heretic_Ajax_pid $last_pid

    set -l llama_ready 0
    set -l searx_ready 0
    if curl -fsS -m 1 -o /dev/null "$searx_url/search?format=json&q=ping" 2>/dev/null
        set searx_ready 1
    end

    # Wait for llama-server (up to 120s) and SearXNG (up to 30s) concurrently.
    for i in (seq 1 600)
        if test "$__heretic_Ajax_signal" = 1
            echo "Interrupted." >&2
            __heretic_Ajax_cleanup
            return 130
        end
        if test $llama_ready -eq 0
            if not kill -0 $__heretic_Ajax_pid 2>/dev/null
                echo "llama-server exited during startup:" >&2
                tail -n 30 $logfile >&2
                __heretic_Ajax_cleanup
                return 1
            end
            if curl -fsS -m 1 -o /dev/null "http://127.0.0.1:$port/health" 2>/dev/null
                set llama_ready 1
            end
        end
        if test $searx_ready -eq 0
            if curl -fsS -m 1 -o /dev/null "$searx_url/search?format=json&q=ping" 2>/dev/null
                set searx_ready 1
            end
        end
        if test $llama_ready -eq 1; and begin; test $searx_ready -eq 1; or test $i -ge 150; end
            break
        end
        sleep 0.2
    end

    if test $llama_ready -eq 0
        echo "Timed out waiting for llama-server on port $port; see $logfile" >&2
        __heretic_Ajax_cleanup
        return 1
    end

    # Make sure the response on 8080 is really our model, not something stale.
    if not curl -fsS -m 2 "http://127.0.0.1:$port/props" 2>/dev/null | string match -q '*ajax-9b-q4*'
        echo "llama-server on port $port is not serving ajax-9b-q4" >&2
        __heretic_Ajax_cleanup
        return 1
    end

    if test $searx_ready -eq 0
        echo "Warning: SearXNG is not responding at $searx_url; web search may fail." >&2
    end

    set -lx XDG_CONFIG_HOME $HOME/.config/opencode-ajax
    set -lx OPENCODE_DB opencode-local.db
    set -lx OPENCODE_DISABLE_SUPERMEMORY 1
    set -lx OPENCODE_DISABLE_PROJECT_CONFIG 1
    set -lx OPENCODE_DISABLE_CLAUDE_CODE 1
    set -lx SEARXNG_URL $searx_url
    /usr/bin/opencode --standalone $argv
    set -l rc $status

    __heretic_Ajax_cleanup
    return $rc
end

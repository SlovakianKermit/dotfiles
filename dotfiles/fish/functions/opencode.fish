function opencode
    systemctl --user start searxng.service 2>/dev/null &
    disown $last_pid
    if not set -q OPENCODE_DISABLE_SUPERMEMORY
        systemctl --user start supermemory.service 2>/dev/null &
        disown $last_pid
    end
    /usr/bin/opencode $argv

    # Count only interactive clients. The persistent `opencode serve --service`
    # daemon must not count, or the cleanup below would never run. Stopped
    # (Ctrl+Z / T-state) clients are ignored too: they are not in use and would
    # otherwise keep the services alive forever.
    set -l clients (pgrep -r R,S -fa '/usr/bin/opencode' | grep -v -- '--service')
    if test (count $clients) -eq 0
        # Stop the shared background server (and any MCP children it owns).
        /usr/bin/opencode service stop 2>/dev/null
        systemctl --user stop searxng.service 2>/dev/null
        if not set -q OPENCODE_DISABLE_SUPERMEMORY
            systemctl --user stop supermemory.service 2>/dev/null
        end
    end
end

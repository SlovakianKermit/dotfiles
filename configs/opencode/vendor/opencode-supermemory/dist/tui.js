// @bun
// src/tui.tsx
import { createSignal } from "solid-js";

// src/rpc.ts
var SUPERMEMORY_RPC_ID = "supermemory";
var SUPERMEMORY_ACTIVITY_EVENT = `rpc.${SUPERMEMORY_RPC_ID}.activity`;
function isSupermemoryActivityEvent(value) {
  if (!value || typeof value !== "object")
    return false;
  const data = value;
  return typeof data.message === "string" && typeof data.title === "string" && typeof data.variant === "string" && typeof data.duration === "number";
}

// src/tui-status.ts
var STATUS_PREFIX = "\u25EA supermemory \xB7 ";
var STATUS_LABEL = "\u25EA supermemory";
var DEFAULT_STATUS_ACTIVITY = "";
function asRecord(value) {
  return value && typeof value === "object" ? value : null;
}
function getRecallActivity(part) {
  const value = asRecord(part);
  if (!value || value.type !== "text")
    return null;
  const metadata = asRecord(value.metadata);
  const supermemory = asRecord(metadata?.supermemory);
  if (supermemory?.activity === "recalled") {
    const count = supermemory.count;
    const tokens = supermemory.tokens;
    if (typeof count === "number" && typeof tokens === "number") {
      return { count, tokens };
    }
  }
  const text = typeof value.text === "string" ? value.text : "";
  if (!text.includes("<supermemory-context>"))
    return null;
  const count = text.split(`
`).filter((line) => line.startsWith("- \u25EA ")).length;
  return count > 0 ? { count, tokens: Math.round(text.length / 4) } : null;
}
function recallLabel(activity) {
  return `recalled ${activity.count} ${activity.count === 1 ? "memory" : "memories"} (${activity.tokens} tok)`;
}
function activityLabel(message) {
  return message.startsWith(STATUS_PREFIX) ? message.slice(STATUS_PREFIX.length) : message;
}
function statusText(running, activity) {
  if (running)
    return `${STATUS_PREFIX}running`;
  return activity ? `${STATUS_PREFIX}${activity}` : STATUS_LABEL;
}

// src/tui.tsx
import { jsx } from "@opentui/solid/jsx-runtime";
var FALLBACK_RUNNING = "#60a5fa";
var FALLBACK_IDLE = "#a78bfa";
function createStatus() {
  const busy = new Set;
  const [running, setRunning] = createSignal(false);
  const [activity, setActivity] = createSignal(DEFAULT_STATUS_ACTIVITY);
  return {
    running,
    activity,
    setActivity,
    markBusy(sessionID) {
      if (sessionID)
        busy.add(sessionID);
      setRunning(busy.size > 0);
    },
    markIdle(sessionID) {
      if (sessionID)
        busy.delete(sessionID);
      setRunning(busy.size > 0);
    }
  };
}
var tui = async (api) => {
  const status = createStatus();
  api.event.on("session.status", (event) => {
    const { sessionID, status: state } = event.properties;
    if (state.type === "busy" || state.type === "retry")
      status.markBusy(sessionID);
    else
      status.markIdle(sessionID);
  });
  api.event.on("session.idle", (event) => {
    status.markIdle(event.properties.sessionID);
  });
  api.event.on("message.part.updated", (event) => {
    const recalled = getRecallActivity(event.properties.part);
    if (recalled)
      status.setActivity(recallLabel(recalled));
  });
  api.event.on("tui.toast.show", (event) => {
    const message = event.properties.message;
    if (message.startsWith(STATUS_PREFIX))
      status.setActivity(activityLabel(message));
  });
  api.slots.register({
    slots: {
      app_bottom: () => /* @__PURE__ */ jsx("box", {
        paddingLeft: 1,
        flexDirection: "row",
        children: /* @__PURE__ */ jsx("text", {
          fg: status.running() ? api.theme.current.info : api.theme.current.success,
          children: statusText(status.running(), status.activity())
        })
      })
    }
  });
};
function v2StatusColor(theme, running) {
  const text = theme?.text;
  if (running) {
    return text?.feedback?.info?.base ?? text?.action?.primary?.base ?? FALLBACK_RUNNING;
  }
  return text?.feedback?.success?.base ?? text?.muted ?? FALLBACK_IDLE;
}
function eventSessionID(event) {
  const data = event.data;
  return typeof data?.sessionID === "string" ? data.sessionID : undefined;
}
var setup = (context) => {
  const status = createStatus();
  const stops = [];
  stops.push(context.data.on("session.execution.started", (event) => {
    status.markBusy(eventSessionID(event));
  }));
  for (const type of [
    "session.execution.succeeded",
    "session.execution.failed",
    "session.execution.interrupted",
    "session.idle",
    "session.deleted"
  ]) {
    stops.push(context.data.on(type, (event) => {
      status.markIdle(eventSessionID(event));
    }));
  }
  stops.push(context.data.listen(({ details }) => {
    if (details.type !== SUPERMEMORY_ACTIVITY_EVENT)
      return;
    const data = details.data;
    if (!isSupermemoryActivityEvent(data))
      return;
    status.setActivity(activityLabel(data.message));
    context.ui.toast.show({
      title: data.title,
      message: data.message,
      variant: data.variant,
      duration: data.duration
    });
  }));
  const render = () => /* @__PURE__ */ jsx("text", {
    fg: v2StatusColor(context.theme, status.running()),
    children: statusText(status.running(), status.activity())
  });
  stops.push(context.ui.slot({ append: "prompt.footer.status", render }));
  return () => {
    for (const stop of stops.splice(0))
      stop();
  };
};
var plugin = {
  id: "supermemory.tui",
  tui,
  setup
};
var tui_default = plugin;
export {
  tui_default as default
};

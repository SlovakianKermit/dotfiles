// src/rpc.ts
var SUPERMEMORY_RPC_ID = "supermemory";
var SUPERMEMORY_ACTIVITY_EVENT = `rpc.${SUPERMEMORY_RPC_ID}.activity`;
var SUPERMEMORY_RPC = {
  id: SUPERMEMORY_RPC_ID,
  methods: {},
  events: {
    activity: {
      schema: {
        type: "object",
        properties: {
          kind: { type: "string" },
          title: { type: "string" },
          message: { type: "string" },
          variant: {
            type: "string",
            enum: ["info", "success", "warning", "error"]
          },
          duration: { type: "number" }
        },
        required: ["kind", "title", "message", "variant", "duration"],
        additionalProperties: false
      }
    }
  }
};
function isSupermemoryActivityEvent(value) {
  if (!value || typeof value !== "object")
    return false;
  const data = value;
  return typeof data.message === "string" && typeof data.title === "string" && typeof data.variant === "string" && typeof data.duration === "number";
}
export {
  SUPERMEMORY_ACTIVITY_EVENT,
  SUPERMEMORY_RPC,
  SUPERMEMORY_RPC_ID,
  isSupermemoryActivityEvent
};

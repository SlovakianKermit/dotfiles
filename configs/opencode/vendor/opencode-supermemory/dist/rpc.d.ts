export declare const SUPERMEMORY_RPC_ID = "supermemory";
/** Wire type of the activity event, as seen on the OpenCode event stream. */
export declare const SUPERMEMORY_ACTIVITY_EVENT = "rpc.supermemory.activity";
export type SupermemoryActivityVariant = "info" | "success" | "warning" | "error";
export interface SupermemoryActivityEvent {
    kind: string;
    title: string;
    message: string;
    variant: SupermemoryActivityVariant;
    duration: number;
}
export declare const SUPERMEMORY_RPC: {
    readonly id: "supermemory";
    readonly methods: {};
    readonly events: {
        readonly activity: {
            readonly schema: {
                readonly type: "object";
                readonly properties: {
                    readonly kind: {
                        readonly type: "string";
                    };
                    readonly title: {
                        readonly type: "string";
                    };
                    readonly message: {
                        readonly type: "string";
                    };
                    readonly variant: {
                        readonly type: "string";
                        readonly enum: readonly ["info", "success", "warning", "error"];
                    };
                    readonly duration: {
                        readonly type: "number";
                    };
                };
                readonly required: readonly ["kind", "title", "message", "variant", "duration"];
                readonly additionalProperties: false;
            };
        };
    };
};
export declare function isSupermemoryActivityEvent(value: unknown): value is SupermemoryActivityEvent;
//# sourceMappingURL=rpc.d.ts.map
type WASocket = {
    user?: {
        id: string;
    };
    relayMessage: (...args: any[]) => Promise<any>;
};
export declare const BLOKS_A2UI_TYPE = "im_a2ui";
export declare const BLOKS_A2UI_REPLY_ACTION = "a2ui_reply_action";
export declare const A2UI_VERSION = "v0.9";
export declare const A2UI_BASIC_CATALOG = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json";
export declare const A2UI_ROOT_ID = "root";
type Json = Record<string, any>;
export type A2UIComponent = Json & {
    id: string;
    component: string;
};
export declare const bloksWidget: ({ type, data, uuid, fallback }: {
    type: string;
    data?: unknown;
    uuid?: string;
    fallback?: string;
}) => {
    type: string;
    data: string;
    uuid: string;
    fallback: string;
};
export declare const a2uiText: (id: string, text: string, { variant }?: {
    variant?: string;
}) => A2UIComponent;
export declare const a2uiImage: (id: string, url: string, { variant, fit }?: {
    variant?: string;
    fit?: string;
}) => A2UIComponent;
export declare const a2uiColumn: (id: string, children?: string[]) => A2UIComponent;
export declare const a2uiRow: (id: string, children?: string[]) => A2UIComponent;
export declare const a2uiCard: (id: string, child: string) => A2UIComponent;
export declare const a2uiInfoCard: (el?: Json) => {
    type: string;
};
export declare const a2uiListCard: (el?: Json) => {
    type: string;
};
export declare const a2uiFallback: (components: Json | Json[]) => string;
export interface A2UIOptions {
    uuid?: string;
    surfaceId?: string;
    root?: string;
    catalogId?: string;
    sendDataModel?: boolean;
    version?: string;
    type?: string;
    title?: string;
    fallback?: string;
    data?: unknown;
}
export declare const a2uiSurface: (components: A2UIComponent[], { surfaceId, root, catalogId, sendDataModel, version, type, title }?: A2UIOptions) => {
    version: string;
    type: string | undefined;
    title: string | undefined;
    createSurface: {
        surfaceId: string;
        root: string;
        catalogId: string | undefined;
        sendDataModel: boolean | undefined;
        components: A2UIComponent[];
    };
};
export declare const a2uiWidget: (components: A2UIComponent[], opts?: A2UIOptions) => {
    type: string;
    data: string;
    uuid: string;
    fallback: string;
};
export interface SendA2UIOptions extends A2UIOptions {
    buttons?: {
        name: string;
        buttonParamsJson: string;
    }[];
    contextInfo?: Json;
    messageId?: string;
    additionalNodes?: any[];
}
export declare const sendA2UI: (sock: WASocket, jid: string, components: A2UIComponent[], { buttons, contextInfo, messageId, additionalNodes, ...widgetOpts }?: SendA2UIOptions) => Promise<import("../index.js").WAMessage>;
export declare const decodeBloksWidget: (msg: any) => {
    type: any;
    uuid: any;
    fallback: any;
    params: any;
} | null;
export {};
//# sourceMappingURL=a2ui.d.ts.map
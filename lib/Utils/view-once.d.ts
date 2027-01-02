import { Buffer } from 'node:buffer';
export declare function normalizeViewOnceId(id?: string | null): string;
export declare function toBufferLike(value: any): Buffer | null;
export declare function unwrapViewOnceMessage(message: any): {
    content: any;
    isViewOnce: boolean;
    wrapperKey: string | null;
};
export declare function extractViewOnceContent(message: any, hintType?: string | null): {
    type: string;
    node: any;
    mediaKey: Buffer<ArrayBufferLike>;
    isViewOnce: boolean;
    wrapperKey: string;
    rawMessage: any;
    text?: undefined;
} | {
    type: string;
    text: any;
    node: any;
    isViewOnce: boolean;
    rawMessage: any;
    mediaKey?: undefined;
    wrapperKey?: undefined;
} | null;
export declare function installViewOnceHook(sock: any): void;
export declare function downloadViewOnceMessage(sock: any, rawMessage: any, key?: any): Promise<{
    buffer: Buffer<ArrayBufferLike>;
    type: string;
    node: any;
    mediaKey: Buffer<ArrayBufferLike>;
    isViewOnce: boolean;
    wrapperKey: string;
    rawMessage: any;
    text?: undefined;
} | {
    buffer: Buffer<ArrayBufferLike>;
    type: string;
    text: any;
    node: any;
    isViewOnce: boolean;
    rawMessage: any;
    mediaKey?: undefined;
    wrapperKey?: undefined;
} | null>;
export declare const readViewOnce: typeof downloadViewOnceMessage;
export declare const downloadViewOnce: typeof downloadViewOnceMessage;
export declare function isViewOnceMessage(message: any): boolean;
export declare function getViewOnceMessage(message: any): {
    type: string;
    node: any;
    mediaKey: Buffer<ArrayBufferLike>;
    isViewOnce: boolean;
    wrapperKey: string;
    rawMessage: any;
    text?: undefined;
} | {
    type: string;
    text: any;
    node: any;
    isViewOnce: boolean;
    rawMessage: any;
    mediaKey?: undefined;
    wrapperKey?: undefined;
} | null;
declare const defaultExport: any;
export default defaultExport;
//# sourceMappingURL=view-once.d.ts.map
import type { proto } from '../../WAProto/index.js';
import type { BinaryNode } from '../WABinary/index.js';
type NativeFlowButton = proto.Message.InteractiveMessage.NativeFlowMessage.INativeFlowButton;
export type ListSection = {
    title: string;
    highlight_label?: string;
    rows: {
        header?: string;
        title: string;
        description?: string;
        id: string;
    }[];
};
/** Pembuat tombol native flow, dipakai di interactiveButtons */
export declare const flowButton: {
    reply: (text: string, id: string) => NativeFlowButton;
    url: (text: string, url: string) => NativeFlowButton;
    copy: (text: string, code: string) => NativeFlowButton;
    call: (text: string, phoneNumber: string) => NativeFlowButton;
    location: (text?: string) => NativeFlowButton;
    list: (title: string, sections: ListSection[]) => NativeFlowButton;
};
type BuildOptions = {
    body?: string;
    footer?: string;
    title?: string;
    subtitle?: string;
    header?: proto.Message.InteractiveMessage.IHeader;
    buttons: NativeFlowButton[];
};
/** Menyusun isi pesan interactive (urutan key penting: interactiveMessage harus pertama) */
export declare const buildInteractiveContent: (opts: BuildOptions) => proto.IMessage;
/** Menambah node <biz> (dan <bot> untuk chat pribadi) supaya tombol native flow tampil di WhatsApp */
export declare const injectInteractiveNodes: (message: proto.IMessage, nodes: BinaryNode[] | undefined, isPrivateChat: boolean) => BinaryNode[] | undefined;
export {};
//# sourceMappingURL=interactive.d.ts.map
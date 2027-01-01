import type { proto } from '../../WAProto/index.js';
import type { WAMessage } from '../Types/index.js';
import type { ILogger } from './logger.js';
/**
 * readViewOnce — View Once reader for this fork.
 *
 * The socket must be paired with an Android companion profile for the
 * media keys of a View Once message to be usable from the same session.
 * With that profile a single pairing is enough: no proto monkey-patch,
 * no message store and no forced reconnect are needed.
 */
export type ReadViewOnceOptions = {
    logger?: ILogger;
    /** Reupload request used when the media URL has expired (410/404). */
    reuploadRequest?: (msg: WAMessage) => Promise<WAMessage>;
};
type ViewOnceSock = {
    updateMediaMessage?: (msg: WAMessage) => Promise<WAMessage>;
};
/**
 * Unwrap a View Once container (V1, V2 or V2 extension), including one
 * nested inside an ephemeral message. Returns the inner content, or
 * undefined when the message is not a View Once message.
 */
export declare const unwrapViewOnceMessage: (content: proto.IMessage | null | undefined) => proto.IMessage | undefined;
export declare const isViewOnceMessage: (message: WAMessage | null | undefined) => boolean;
/**
 * Download the media inside a quoted View Once message as a Buffer.
 * Throws Boom 400 when the message is not View Once media and Boom 410
 * when the media has expired and cannot be reuploaded.
 */
export declare const readViewOnce: (sock: ViewOnceSock, quotedMsg: WAMessage, options?: ReadViewOnceOptions) => Promise<Buffer>;
export {};
//# sourceMappingURL=view-once.d.ts.map
import { Buffer } from 'node:buffer';
import { downloadMediaMessage } from './messages.js';
const WRAPPERS = [
    'ephemeralMessage',
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension',
    'viewOnceMessagesV2',
    'viewOnceMessagesV2Extension',
    'viewOnceMessageV3',
    'documentWithCaptionMessage',
    'editedMessage',
    'botInvokeMessage',
    'deviceSentMessage'
];
const MEDIA_TYPES = [
    'imageMessage',
    'videoMessage',
    'audioMessage',
    'ptvMessage',
    'documentMessage',
    'stickerMessage'
];
const TEXT_TYPES = ['extendedTextMessage', 'conversation', 'text'];
export function normalizeViewOnceId(id) {
    return id ? String(id).replace(/^(true|false)_/i, '') : '';
}
export function toBufferLike(value) {
    if (!value)
        return null;
    if (Buffer.isBuffer(value))
        return value;
    if (value instanceof Uint8Array)
        return Buffer.from(value);
    if (Array.isArray(value))
        return Buffer.from(value);
    if (typeof value === 'object' && Array.isArray(value.data))
        return Buffer.from(value.data);
    if (typeof value === 'string' && value.length > 0) {
        try {
            const b = Buffer.from(value, 'base64');
            return b.length ? b : null;
        }
        catch {
            return null;
        }
    }
    return null;
}
export function unwrapViewOnceMessage(message) {
    let current = message;
    const seen = new Set();
    let isViewOnce = false;
    let wrapperKey = null;
    while (current && typeof current === 'object' && !seen.has(current)) {
        seen.add(current);
        const keys = Object.keys(current);
        const voKey = keys.find(k => /viewonce|ptv/i.test(k));
        if (voKey) {
            isViewOnce = true;
            wrapperKey || (wrapperKey = voKey);
        }
        let next = null;
        if (current.message && typeof current.message === 'object' && !Buffer.isBuffer(current.message)) {
            next = current.message;
        }
        else {
            for (const key of WRAPPERS) {
                if (current[key]?.message) {
                    if (/viewonce|ptv/i.test(key)) {
                        isViewOnce = true;
                        wrapperKey || (wrapperKey = key);
                    }
                    next = current[key].message;
                    break;
                }
            }
        }
        if (!next)
            break;
        current = next;
    }
    return { content: current, isViewOnce, wrapperKey };
}
export function extractViewOnceContent(message, hintType) {
    if (!message)
        return null;
    if (typeof message !== 'object')
        return null;
    const { content, isViewOnce, wrapperKey } = unwrapViewOnceMessage(message);
    if (!content || typeof content !== 'object')
        return null;
    for (const type of MEDIA_TYPES) {
        const node = content[type];
        if (!node || typeof node !== 'object')
            continue;
        const mediaKey = toBufferLike(node.mediaKey);
        const valid = isViewOnce ||
            node.viewOnce === true ||
            type === 'ptvMessage' ||
            Boolean(mediaKey?.length);
        if (valid && mediaKey?.length) {
            return {
                type,
                node: { ...node, mediaKey },
                mediaKey,
                isViewOnce: true,
                wrapperKey: wrapperKey || 'viewOnceMessageV2',
                rawMessage: message
            };
        }
    }
    if (content.mediaKey) {
        const mediaKey = toBufferLike(content.mediaKey);
        if (mediaKey?.length && (content.url || content.directPath || content.mimetype)) {
            const mime = String(content.mimetype || '').toLowerCase();
            const guessed = hintType
                ? String(hintType)
                : mime.startsWith('image/')
                    ? 'imageMessage'
                    : mime.startsWith('video/')
                        ? 'videoMessage'
                        : mime.startsWith('audio/')
                            ? 'audioMessage'
                            : 'documentMessage';
            return {
                type: guessed,
                node: { ...content, mediaKey },
                mediaKey,
                isViewOnce: true,
                wrapperKey: wrapperKey || 'viewOnceMessageV2',
                rawMessage: message
            };
        }
    }
    if (isViewOnce) {
        for (const t of TEXT_TYPES) {
            if (t === 'conversation') {
                if (typeof content.conversation === 'string' && content.conversation) {
                    return {
                        type: 'text',
                        text: content.conversation,
                        node: content,
                        isViewOnce: true,
                        rawMessage: message
                    };
                }
                continue;
            }
            const tn = content[t];
            if (tn) {
                const text = tn.text || tn.conversation || '';
                if (text) {
                    return {
                        type: 'text',
                        text,
                        node: tn,
                        isViewOnce: true,
                        rawMessage: message
                    };
                }
            }
        }
    }
    return null;
}
function storeViewOnce(rawMsg) {
    var _a;
    if (!rawMsg?.key?.id || !rawMsg?.message)
        return;
    const found = extractViewOnceContent(rawMsg.message, rawMsg.messageType);
    if (!found)
        return;
    rawMsg.key.isViewOnce = true;
    rawMsg.__viewOnce = {
        ...found,
        key: rawMsg.key,
        at: Date.now()
    };
    const cache = ((_a = globalThis).__viewOnceCache ?? (_a.__viewOnceCache = new Map()));
    const rawId = rawMsg.key.id;
    const normId = normalizeViewOnceId(rawId);
    cache.set(rawId, rawMsg.__viewOnce);
    if (normId && normId !== rawId)
        cache.set(normId, rawMsg.__viewOnce);
    console.log(`\x1b[32m[BAILEYS RVO] Capture ${rawId} (${found.type})\x1b[0m`);
    if (cache.size > 500) {
        const first = cache.keys().next().value;
        if (first)
            cache.delete(first);
    }
}
function handlePayload(payload) {
    const list = Array.isArray(payload) ? payload : (payload?.messages ?? []);
    if (!Array.isArray(list))
        return;
    for (const rawMsg of list) {
        try {
            storeViewOnce(rawMsg);
        }
        catch (err) {
            console.error('[BAILEYS RVO ERROR]', err);
        }
    }
}
export function installViewOnceHook(sock) {
    if (!sock?.ev || typeof sock.ev.emit !== 'function')
        return;
    if (sock.__viewOnceHookInstalled)
        return;
    const originalEmit = sock.ev.emit.bind(sock.ev);
    sock.ev.emit = function patchedEmit(event, ...args) {
        if (event === 'messages.upsert' || event === 'messages.set') {
            try {
                handlePayload(args[0]);
            }
            catch (err) {
                console.error('[BAILEYS RVO HOOK ERROR]', err);
            }
        }
        return originalEmit(event, ...args);
    };
    sock.__viewOnceHookInstalled = true;
    console.log('\x1b[32m[BAILEYS RVO] Hook terpasang di socket.\x1b[0m');
}
export async function downloadViewOnceMessage(sock, rawMessage, key) {
    const extracted = extractViewOnceContent(rawMessage);
    if (!extracted)
        return null;
    const msgObj = {
        key: { ...(key || {}), isViewOnce: true },
        message: rawMessage
    };
    const buffer = await downloadMediaMessage(msgObj, 'buffer', {}, { logger: console });
    return { ...extracted, buffer };
}
export const readViewOnce = downloadViewOnceMessage;
export const downloadViewOnce = downloadViewOnceMessage;
export function isViewOnceMessage(message) {
    return Boolean(extractViewOnceContent(message));
}
export function getViewOnceMessage(message) {
    return extractViewOnceContent(message);
}
const defaultExport = downloadViewOnceMessage;
defaultExport.downloadViewOnceMessage = downloadViewOnceMessage;
defaultExport.readViewOnce = readViewOnce;
defaultExport.extractViewOnceContent = extractViewOnceContent;
defaultExport.unwrapViewOnceMessage = unwrapViewOnceMessage;
defaultExport.installViewOnceHook = installViewOnceHook;
export default defaultExport;
//# sourceMappingURL=view-once.js.map
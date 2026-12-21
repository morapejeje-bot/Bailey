const toJson = (value) => JSON.stringify(value);
/** Pembuat tombol native flow, dipakai di interactiveButtons */
export const flowButton = {
    reply: (text, id) => ({
        name: 'quick_reply',
        buttonParamsJson: toJson({ display_text: text, id })
    }),
    url: (text, url) => ({
        name: 'cta_url',
        buttonParamsJson: toJson({ display_text: text, url, merchant_url: url })
    }),
    copy: (text, code) => ({
        name: 'cta_copy',
        buttonParamsJson: toJson({ display_text: text, id: code, copy_code: code })
    }),
    call: (text, phoneNumber) => ({
        name: 'cta_call',
        buttonParamsJson: toJson({ display_text: text, phone_number: phoneNumber })
    }),
    location: (text = 'Kirim Lokasi') => ({
        name: 'send_location',
        buttonParamsJson: toJson({ display_text: text })
    }),
    list: (title, sections) => ({
        name: 'single_select',
        buttonParamsJson: toJson({ title, sections })
    })
};
/** Menyusun isi pesan interactive (urutan key penting: interactiveMessage harus pertama) */
export const buildInteractiveContent = (opts) => {
    let header;
    if (opts.header) {
        header = { ...opts.header, title: opts.title, subtitle: opts.subtitle };
    }
    else if (opts.title || opts.subtitle) {
        header = { title: opts.title, subtitle: opts.subtitle, hasMediaAttachment: false };
    }
    return {
        interactiveMessage: {
            header,
            body: { text: opts.body || '' },
            footer: opts.footer ? { text: opts.footer } : undefined,
            nativeFlowMessage: { buttons: opts.buttons, messageParamsJson: '' }
        },
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 }
    };
};
const unwrap = (message) => {
    let current = message;
    for (let i = 0; i < 5; i++) {
        const inner = current.ephemeralMessage?.message ||
            current.viewOnceMessage?.message ||
            current.viewOnceMessageV2?.message ||
            current.viewOnceMessageV2Extension?.message;
        if (!inner)
            break;
        current = inner;
    }
    return current;
};
/** Menambah node <biz> (dan <bot> untuk chat pribadi) supaya tombol native flow tampil di WhatsApp */
export const injectInteractiveNodes = (message, nodes, isPrivateChat) => {
    const flow = unwrap(message).interactiveMessage?.nativeFlowMessage;
    if (!flow?.buttons?.length) {
        return nodes;
    }
    const list = [...(nodes || [])];
    if (!list.some(n => n.tag === 'biz')) {
        list.push({
            tag: 'biz',
            attrs: {},
            content: [
                {
                    tag: 'interactive',
                    attrs: { type: 'native_flow', v: '1' },
                    content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
                }
            ]
        });
    }
    if (isPrivateChat && !list.some(n => n.tag === 'bot')) {
        list.push({ tag: 'bot', attrs: { biz_bot: '1' } });
    }
    return list;
};
//# sourceMappingURL=interactive.js.map
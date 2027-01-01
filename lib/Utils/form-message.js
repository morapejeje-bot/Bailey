import { randomBytes } from 'crypto';
export const sendForm = async (sock, jid, opts = {}) => {
    const { title = '', body = '', footer = '', button = 'Open form', components = [], rating = false } = opts;
    const params = rating
        ? { version: '1', layout: [{ type: 'Rating', id: 'star_rating', rating_type: 'STAR_RATING' }] }
        : {
            version: '2',
            payload: {
                type: 'a2ui_form',
                data: {
                    root: 'form_root',
                    components: [
                        { id: 'form_root', component: 'form', children: components.map((c) => c.id) },
                        ...components
                    ]
                }
            }
        };
    return sock.relayMessage(jid, {
        messageContextInfo: { messageSecret: randomBytes(32) },
        interactiveMessage: {
            header: { title, hasMediaAttachment: false },
            body: { text: body },
            footer: { text: footer },
            nativeFlowMessage: {
                buttons: [{ name: 'form_message', buttonParamsJson: JSON.stringify({ display_text: button }) }],
                messageParamsJson: JSON.stringify(params),
                messageVersion: 1
            }
        }
    }, {
        additionalNodes: [{
                tag: 'biz',
                attrs: {},
                content: [{
                        tag: 'interactive',
                        attrs: { type: 'native_flow', v: '1' },
                        content: [{ tag: 'native_flow', attrs: { v: '9', name: 'form_message' } }]
                    }]
            }]
    });
};
export const parseFormResponse = (m) => {
    const res = m?.message?.interactiveResponseMessage;
    const flow = res?.nativeFlowResponseMessage;
    if (flow?.name !== 'form_message')
        return null;
    return { text: res.body?.text || '', answers: JSON.parse(flow.paramsJson || '{}') };
};
//# sourceMappingURL=form-message.js.map
import { Boom } from '@hapi/boom'
import type { proto } from '../../WAProto/index.js'
import type { WAMessage } from '../Types'
import type { ILogger } from './logger'
import { downloadMediaMessage } from './messages'

/**
 * readViewOnce — View Once reader for this fork.
 *
 * The socket must be paired with an Android companion profile for the
 * media keys of a View Once message to be usable from the same session.
 * With that profile a single pairing is enough: no proto monkey-patch,
 * no message store and no forced reconnect are needed.
 */

export type ReadViewOnceOptions = {
	logger?: ILogger
	/** Reupload request used when the media URL has expired (410/404). */
	reuploadRequest?: (msg: WAMessage) => Promise<WAMessage>
}

type ViewOnceSock = {
	updateMediaMessage?: (msg: WAMessage) => Promise<WAMessage>
}

const MEDIA_KEYS = ['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage'] as const

/**
 * Unwrap a View Once container (V1, V2 or V2 extension), including one
 * nested inside an ephemeral message. Returns the inner content, or
 * undefined when the message is not a View Once message.
 */
export const unwrapViewOnceMessage = (
	content: proto.IMessage | null | undefined
): proto.IMessage | undefined => {
	let current = content ?? undefined
	for (let i = 0; i < 5 && current; i++) {
		const viewOnce = current.viewOnceMessage || current.viewOnceMessageV2 || current.viewOnceMessageV2Extension
		if (viewOnce?.message) {
			return viewOnce.message
		}
		current = current.ephemeralMessage?.message ?? undefined
	}
	return undefined
}

export const isViewOnceMessage = (message: WAMessage | null | undefined): boolean =>
	!!unwrapViewOnceMessage(message?.message)

/**
 * Download the media inside a quoted View Once message as a Buffer.
 * Throws Boom 400 when the message is not View Once media and Boom 410
 * when the media has expired and cannot be reuploaded.
 */
export const readViewOnce = async (
	sock: ViewOnceSock,
	quotedMsg: WAMessage,
	options: ReadViewOnceOptions = {}
): Promise<Buffer> => {
	if (!quotedMsg?.message) {
		throw new Boom('readViewOnce requires a quoted message', { statusCode: 400 })
	}
	const inner = unwrapViewOnceMessage(quotedMsg.message)
	if (!inner) {
		throw new Boom('quoted message is not a view once message', { statusCode: 400 })
	}
	const mediaKey = MEDIA_KEYS.find(key => inner[key])
	if (!mediaKey) {
		throw new Boom('view once message does not contain downloadable media', { statusCode: 400 })
	}

	const reuploadRequest = options.reuploadRequest ?? sock?.updateMediaMessage
	try {
		return await downloadMediaMessage(
			{ ...quotedMsg, message: inner },
			'buffer',
			{},
			reuploadRequest && options.logger ? { reuploadRequest, logger: options.logger } : undefined
		)
	} catch (error) {
		const status = (error as { status?: number })?.status
		if (status === 410 || status === 404) {
			throw new Boom('view once media has expired', { statusCode: 410 })
		}
		throw error
	}
}

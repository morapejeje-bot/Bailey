import { unwrapViewOnceMessage, isViewOnceMessage, readViewOnce } from '../../Utils/view-once'

describe('unwrapViewOnceMessage', () => {
	it('unwraps viewOnceMessageV2', () => {
		const inner = { imageMessage: { url: 'https://example.com/a' } }
		expect(unwrapViewOnceMessage({ viewOnceMessageV2: { message: inner } })).toEqual(inner)
	})

	it('unwraps view once nested in ephemeral', () => {
		const inner = { videoMessage: { url: 'https://example.com/v' } }
		expect(
			unwrapViewOnceMessage({ ephemeralMessage: { message: { viewOnceMessage: { message: inner } } } })
		).toEqual(inner)
	})

	it('returns undefined for a normal message', () => {
		expect(unwrapViewOnceMessage({ conversation: 'hi' })).toBeUndefined()
		expect(isViewOnceMessage({ message: { conversation: 'hi' } } as never)).toBe(false)
	})
})

describe('readViewOnce', () => {
	it('rejects a non view once message with 400', async () => {
		await expect(readViewOnce({}, { message: { conversation: 'hi' } } as never)).rejects.toMatchObject({
			output: { statusCode: 400 }
		})
	})
})

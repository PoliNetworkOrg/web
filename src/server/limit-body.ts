/**
 * The most a request may send. The largest legitimate body is a problem report posted without JavaScript: the form is
 * URL-encoded, where one three-byte character takes nine bytes, so a description of 5,000 `€` is about 46 KB.
 */
export const MAX_REQUEST_BODY = 64 * 1024

export type LimitedBody = { tooLarge: true } | { tooLarge: false; body: Uint8Array<ArrayBuffer> | null }

/**
 * Reads the body of `request` into memory, up to `limit` bytes. A larger body, whether its `Content-Length` says so
 * or it arrives without one, is reported as too large and not read any further.
 */
export async function readBodyWithin(request: Request, limit: number): Promise<LimitedBody> {
  const declared = request.headers.get("content-length")
  if (declared !== null && Number(declared) > limit) return { tooLarge: true }
  if (!request.body) return { tooLarge: false, body: null }

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel().catch(() => {})
      return { tooLarge: true }
    }
    chunks.push(value)
  }

  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { tooLarge: false, body }
}

export const payloadTooLarge = () => refusal(413, "Payload Too Large")

/** The answer to a body that broke off, usually because the client hung up. */
export const badRequest = () => refusal(400, "Bad Request")

function refusal(status: number, text: string) {
  return new Response(text, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  })
}

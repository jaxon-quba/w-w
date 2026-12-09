/**
 * Reference numbers for inquiries, such as YBX-7F3K2Q.
 * Six characters from an alphabet without look-alikes (no 0/O, 1/I/L),
 * drawn from the platform's secure random source.
 */
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

export function createReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  let code = ''
  for (const byte of bytes) code += ALPHABET[byte % ALPHABET.length]
  return `YBX-${code}`
}

/** HMAC-SHA256 of a webhook body, as lowercase hex. The backend recomputes it to check the sender. */
export async function signBody(body: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body))
  return [...new Uint8Array(signature)].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

/** Compares two secrets without revealing, through timing, how much of them matched. */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder()
  const [first, second] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ])
  const left = new Uint8Array(first)
  const right = new Uint8Array(second)
  let difference = 0
  for (let index = 0; index < left.length; index++) difference |= left[index]! ^ right[index]!
  return difference === 0
}

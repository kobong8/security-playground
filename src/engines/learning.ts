export function blockModel(mode: 'ECB' | 'CBC', input: number[], iv: number) {
  let previous = iv
  return input.map((plain, index) => {
    const link = mode === 'CBC' ? previous : null
    const mixed = link === null ? plain : plain ^ link
    const output = (mixed * 17 + 43) % 256
    previous = output
    return { index: index + 1, plain, link, mixed, output }
  })
}

const limit = 256 * 1024
export function base64(input: string, mode: 'encode' | 'decode') {
  if (!input.length) throw new Error('변환할 값을 입력하세요.')
  if (input.length > Math.ceil(limit / 3) * 4) throw new Error('입력이 너무 큽니다.')
  if (mode === 'encode') {
    const bytes = new TextEncoder().encode(input)
    if (bytes.length > limit) throw new Error('UTF-8 입력은 256 KiB 이하여야 합니다.')
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    return btoa(binary)
  }
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(input)) {
    throw new Error('패딩을 포함한 표준 Base64 형식을 확인하세요.')
  }
  const binary = atob(input)
  if (binary.length > limit || btoa(binary) !== input) throw new Error('표준 Base64 형식 또는 크기를 확인하세요.')
  try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(binary, char => char.charCodeAt(0))) }
  catch { throw new Error('복원한 바이트는 올바른 UTF-8 텍스트가 아닙니다.') }
}

export async function compareGcm(change: 'tag' | 'ciphertext' | 'aad' = 'tag') {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const additionalData = Uint8Array.of(1)
  const params = { name: 'AES-GCM', iv, additionalData }
  const sample = new TextEncoder().encode('Security Playground sample')
  const encrypted = new Uint8Array(await crypto.subtle.encrypt(params, key, sample))
  const decoded = await crypto.subtle.decrypt(params, key, encrypted)
  const modified = encrypted.slice()
  if (change === 'tag') modified[modified.length - 1] ^= 1
  if (change === 'ciphertext') modified[0] ^= 1
  const receiveParams = change === 'aad' ? { ...params, additionalData: Uint8Array.of(2) } : params
  let rejected = false
  try { await crypto.subtle.decrypt(receiveParams, key, modified) }
  catch (error) {
    if (!(error instanceof DOMException) || error.name !== 'OperationError') throw error
    rejected = true
  }
  return { originalMatches: new TextDecoder().decode(decoded) === new TextDecoder().decode(sample), rejected }
}

export async function checkCbcVector() {
  const bytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], byte => Number.parseInt(byte, 16))
  const iv = bytes('000102030405060708090a0b0c0d0e0f')
  const key = await crypto.subtle.importKey('raw', bytes('2b7e151628aed2a6abf7158809cf4f3c'), 'AES-CBC', false, ['encrypt'])
  const output = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, bytes('6bc1bee22e409f96e93d7e117393172a'))
  // The Web Crypto padding block is beyond the first block in this NIST vector.
  const firstBlock = Array.from(new Uint8Array(output, 0, 16), byte => byte.toString(16).padStart(2, '0')).join('')
  return firstBlock === '7649abac8119b246cee98e9b12e9197d'
}

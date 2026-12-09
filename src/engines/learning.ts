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

export const questions = [
  { prompt: 'ECB에서 동일한 키와 동일한 두 평문 블록을 사용하면?', options: ['암호문 블록이 같다', '암호문 블록이 반드시 다르다'], answer: 0, explanation: 'ECB는 블록을 독립적으로 처리하므로 같은 입력과 키는 같은 출력을 냅니다.' },
  { prompt: 'CBC에서 첫 블록을 암호화하기 전에 무엇과 XOR 하나요?', options: ['다음 평문 블록', '초기화 벡터(IV)'], answer: 1, explanation: '첫 블록에는 IV, 그 후에는 직전 암호문 블록이 연결됩니다.' },
  { prompt: 'CBC만으로 메시지 무결성을 확인할 수 있나요?', options: ['아니요. 별도의 인증이 필요합니다.', '예. IV가 인증 역할을 합니다.'], answer: 0, explanation: 'IV는 첫 입력을 다양하게 하지만 무결성을 검증하지는 않습니다.' },
]
export const mission = [
  { prompt: '로그에 근거한 초기 가설은 무엇인가요?', options: ['계정 탈취 가능성이 있어 조사한다', '관리자 계정 탈취가 확정됐다', '실패 로그는 무시한다'], answer: 0, explanation: '실패 후 성공과 내보내기 요청은 조사 근거지만 정상 관리자 활동일 가능성도 있습니다.' },
  { prompt: '어떤 추가 증거를 먼저 확인할까요?', options: ['로그를 지운 뒤 재현한다', '세션·기기·MFA·내보내기 결과를 대조한다', '실패 횟수만 확인한다'], answer: 1, explanation: '여러 증거를 대조해야 계정 사용 주체와 실제 영향을 구분할 수 있습니다.' },
  { prompt: '조사 중 어떤 보호 조치를 선택할까요?', options: ['관련 계정을 모두 영구 삭제한다', '아무 조치 없이 기다린다', '기록을 보존하고 의심 세션을 차단하며 계정을 보호한다'], answer: 2, explanation: '피해 확산을 제한하면서 조사에 필요한 자료도 유지합니다.' },
  { prompt: '복구를 마치기 전에 무엇을 검증할까요?', options: ['정상 계정 이용이 가능하고 증거가 보존됐는지 확인한다', '사고 알림이 사라졌는지만 확인한다'], answer: 0, explanation: '복구는 정상 업무와 조사 가능성을 모두 확인해야 완료할 수 있습니다.' },
]

export async function compareGcm() {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const params = { name: 'AES-GCM', iv }
  const sample = new TextEncoder().encode('Security Playground sample')
  const encrypted = new Uint8Array(await crypto.subtle.encrypt(params, key, sample))
  const decoded = await crypto.subtle.decrypt(params, key, encrypted)
  const modified = encrypted.slice()
  modified[modified.length - 1] ^= 1
  let rejected = false
  try { await crypto.subtle.decrypt(params, key, modified) }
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

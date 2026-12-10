import { useState } from 'react'
import { xorRoundtrip } from '../engines/models'

export function XorPractice() {
  const [input, setInput] = useState('0101')
  const [mask, setMask] = useState('0011')
  const valid = /^[01]{4}$/.test(input) && /^[01]{4}$/.test(mask)
  const [original, output, restored] = valid
    ? xorRoundtrip(Number.parseInt(input, 2), Number.parseInt(mask, 2)).map(value => value.toString(2).padStart(4, '0'))
    : []

  return <section className="chapter-figure">
    <h3>직접 계산하기 · 4비트 XOR</h3>
    <p id="xor-help">0과 1 네 자리씩을 입력하세요. 같은 위치의 비트가 서로 다를 때 결과는 1입니다.</p>
    <div className="fields">
      <label>입력 비트열<input type="text" inputMode="numeric" maxLength={4} value={input} onChange={event => setInput(event.target.value)} aria-describedby="xor-help" /></label>
      <label>마스크 비트열<input type="text" inputMode="numeric" maxLength={4} value={mask} onChange={event => setMask(event.target.value)} aria-describedby="xor-help" /></label>
    </div>
    {valid && <table className="xor-table">
      <caption>자리별 계산</caption>
      <thead><tr><th scope="col">단계</th>{[1, 2, 3, 4].map(position => <th key={position} scope="col">{position}번</th>)}</tr></thead>
      <tbody>{[
        ['처음 입력', original], ['마스크', mask], ['첫 XOR', output], ['같은 마스크로 복원', restored],
      ].map(([label, bits]) => <tr key={label}><th scope="row">{label}</th>
        {[...bits].map((bit, index) => <td key={index} data-flipped={mask[index] === '1'}>{bit}</td>)}
      </tr>)}</tbody>
    </table>}
    <p role="status">{valid ? `${input} ⊕ ${mask} = ${output} · 복원 결과 ${restored}` : '두 입력 모두 0과 1로 이루어진 네 자리가 필요합니다.'}</p>
  </section>
}

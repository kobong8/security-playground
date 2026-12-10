import { PacketSample } from './PacketLab'
import { GcmPractice } from './GcmPractice'
import { XorPractice } from './XorPractice'
import type { ReactNode } from 'react'

function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="chapter-figure">
    <figcaption>{caption}</figcaption>
    {children}
  </figure>
}

function Flow({ steps }: { steps: string[] }) {
  return <ol className="chapter-flow">
    {steps.map((step, index) => <li key={step}>
      {index > 0 && <span aria-hidden="true" className="chapter-arrow" />}
      <span>{step}</span>
    </li>)}
  </ol>
}

export function ChapterFlow({ caption, steps }: { caption: string; steps: string[] }) {
  return <Figure caption={caption}><Flow steps={steps} /></Figure>
}

export function ChapterTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: string[][] }) {
  return <Figure caption={caption}>
    <table aria-label={caption}>
      <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
      <tbody>{rows.map(([label, ...cells]) => <tr key={[label, ...cells].join("~")}>
        <th scope="row">{label}</th>
        {cells.map((cell, index) => <td key={headers[index + 1]}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
  </Figure>
}

function AesState({ shifted }: { shifted: boolean }) {
  return <table className="aes-state">
    <caption>{shifted ? 'ShiftRows 적용 후' : 'ShiftRows 적용 전'}</caption>
    <tbody>{[0, 1, 2, 3].map(row => <tr key={row}>
      <th scope="row">행 {row}</th>
      {[0, 1, 2, 3].map(column => <td key={column}>
        {((column + (shifted ? row : 0)) % 4 * 4 + row).toString(16).padStart(2, '0')}
      </td>)}
    </tr>)}</tbody>
  </table>
}

const blockPicture = [
  '00000000',
  '00111100',
  '01000010',
  '01011010',
  '01011010',
  '01000010',
  '00111100',
  '00000000',
]

function BlockPicture({ encrypted }: { encrypted: boolean }) {
  const caption = encrypted ? 'ECB 암호문 블록' : '평문 블록'
  return <figure className="block-picture">
    <figcaption>{caption}</figcaption>
    <div className="block-picture-grid" role="img" aria-label={encrypted
      ? '값은 A와 B로 바뀌었지만 가운데 윤곽 모양이 평문과 같습니다.'
      : '같은 값 1이 가운데 윤곽을 만들고, 값 0이 바깥을 채웁니다.'}>
      {blockPicture.flatMap((row, rowIndex) => [...row].map((value, column) => <span
        key={`${rowIndex}-${column}`} data-value={value} data-encrypted={encrypted} aria-hidden="true"
      >{encrypted ? (value === '0' ? 'A' : 'B') : value}</span>))}
    </div>
  </figure>
}

export const chapterFigures: Readonly<Record<string, ReactNode>> = {
  'packet-sample': <PacketSample />,
  'gcm-practice': <GcmPractice />,
  'xor-practice': <XorPractice />,
  'ecb-pattern': <Figure caption="그림 2. ECB에서는 값이 바뀌어도 블록의 윤곽이 남습니다">
    <div className="chapter-split"><BlockPicture encrypted={false} /><BlockPicture encrypted /></div>
    <p>한 칸은 블록 하나입니다. 그림에서 A와 B는 암호문 블록을 구별하기 위한 이름입니다.</p>
  </Figure>,
  'feistel-spn': <Figure caption="그림 1. Feistel과 SPN에서 한 라운드가 처리하는 범위">
    <div className="chapter-split">
      <div><h3>Feistel</h3><Flow steps={['입력을 왼쪽 L과 오른쪽 R로 분할', 'R과 라운드 키로 F 계산', '새 왼쪽 = R · 새 오른쪽 = L ⊕ F(R, K)']} /></div>
      <div><h3>SPN</h3><Flow steps={['전체 상태에 라운드 키 결합', '여러 작은 묶음의 값을 치환', '묶음 사이로 영향이 퍼지도록 재배치 또는 혼합']} /></div>
    </div>
  </Figure>,
  'des-round': <Figure caption="그림 1. DES의 전체 흐름과 한 라운드 내부">
    <Flow steps={['64비트 평문', '초기 순열 IP', 'Feistel 16라운드', '좌우를 교환해 결합', '역순열 IP⁻¹', '64비트 암호문']} />
    <h3>라운드 함수 F</h3>
    <Flow steps={['오른쪽 32비트', '확장 E · 48비트', '48비트 라운드 키와 XOR', 'S-box 8개 · 32비트', '순열 P · 32비트']} />
  </Figure>,
  'triple-des': <Figure caption="그림 2. 3DES의 EDE 흐름">
    <Flow steps={['64비트 평문', 'K₁로 DES 암호화', 'K₂로 DES 복호화', 'K₃로 DES 암호화', '64비트 암호문']} />
  </Figure>,
  'aes-state': <Figure caption="그림 1. 바이트 00부터 0f까지 채운 AES 상태에서 ShiftRows만 적용한 예">
    <div className="chapter-split"><AesState shifted={false} /><AesState shifted /></div>
  </Figure>,
  'aes-round': <Figure caption="그림 2. AES-128에서 키를 결합하는 시점과 최종 라운드">
    <h3>시작</h3>
    <Flow steps={['16바이트 상태', 'AddRoundKey · 키 0']} />
    <h3>1~9라운드</h3>
    <Flow steps={['SubBytes', 'ShiftRows', 'MixColumns', 'AddRoundKey · 해당 라운드 키']} />
    <h3>10라운드</h3>
    <Flow steps={['SubBytes', 'ShiftRows', 'AddRoundKey · 키 10', '16바이트 암호문']} />
  </Figure>,
  'des-aes': <Figure caption="표 1. DES, 3DES, AES의 구조와 크기">
    <table>
      <thead><tr><th scope="col">항목</th><th scope="col">DES</th><th scope="col">3DES</th><th scope="col">AES</th></tr></thead>
      <tbody>
        <tr><th scope="row">블록</th><td>64비트</td><td>64비트</td><td>128비트</td></tr>
        <tr><th scope="row">키</th><td>56비트 유효 키</td><td>DES 키 묶음</td><td>128 / 192 / 256비트</td></tr>
        <tr><th scope="row">구조</th><td>Feistel</td><td>DES EDE</td><td>SPN</td></tr>
        <tr><th scope="row">라운드</th><td>16</td><td>16 × 3</td><td>10 / 12 / 14</td></tr>
      </tbody>
    </table>
  </Figure>,
  'ecb-cbc': <Figure caption="그림 1. 같은 두 평문 블록이 ECB와 CBC에서 암호화되는 경로">
    <div className="chapter-split">
      <div><h3>ECB · 블록 독립</h3><Flow steps={['P₁ → E(K, P₁) → C₁', 'P₂ → E(K, P₂) → C₂', 'P₁ = P₂이면 C₁ = C₂']} /></div>
      <div><h3>CBC · 이전 출력 연결</h3><Flow steps={['P₁ ⊕ IV → 암호화 → C₁', 'C₁을 두 번째 블록에 전달', 'P₂ ⊕ C₁ → 암호화 → C₂']} /></div>
    </div>
  </Figure>,
}

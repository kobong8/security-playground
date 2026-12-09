import { useState } from 'react'

export const loginEvidence = [
  {time:'09:00',account:'user01',event:'LOGIN_SUCCESS',count:1,meaning:'일반 계정 로그인 성공'},
  {time:'09:02',account:'admin',event:'LOGIN_FAILED',count:35,meaning:'관리자 계정의 인증 실패가 반복됨'},
  {time:'09:03',account:'admin',event:'LOGIN_SUCCESS',count:1,meaning:'이전 실패 뒤 관리자 인증에 성공함'},
  {time:'09:04',account:'admin',event:'EXPORT_REQUEST',count:1,meaning:'내보내기 요청이 기록됨. 완료 여부는 기록에 없음'},
] as const

export function EvidenceTimeline() {
  const [selected,setSelected]=useState<number|null>(null)
  const max=Math.max(...loginEvidence.map(event=>event.count))
  return <figure className="model-figure">
    <figcaption>시각별 인증·작업 이벤트</figcaption>
    <svg viewBox="0 0 520 175" role="img" aria-label="합성 로그 발생 수: 09:00 1건, 09:02 35건, 09:03 1건, 09:04 1건">
      <line className="axis" x1="30" x2="490" y1="140" y2="140"/>
      {loginEvidence.map(({time,count},i)=>{
        const x=48+i*118, height=count/max*110
        return <g key={time}>
          <rect className={selected===i?'bar-alt':'bar'} x={x} y={140-height} width="66" height={height}/>
          <text x={x+33} y={132-height} textAnchor="middle" fontSize="16">{count}</text>
          <text x={x+33} y="162" textAnchor="middle" fontSize="15">{time}</text>
        </g>
      })}
    </svg>
    <ol className="model-steps">{loginEvidence.map((event,i)=><li key={event.time} data-state={selected===i?'active':undefined}>
      <button className="secondary" aria-pressed={selected===i} onClick={()=>setSelected(i)}>{event.time} · {event.count}건</button>
      <small>{event.account} · {event.event}</small>
    </li>)}</ol>
    <p role="status">{selected===null?'시각을 선택하면 그 기록에서 확인할 수 있는 사실이 표시됩니다.':loginEvidence[selected].meaning}</p>
  </figure>
}

export function BlockStrip({mode,step,rows}:{mode:'ECB'|'CBC';step:number;rows:readonly {plain:number;output:number}[]}) {
  return <figure className="model-figure"><figcaption>블록 {mode==='CBC'?'연결':'독립 처리'}의 진행 상태</figcaption>
    <ol className="model-steps">{rows.map((row,index)=><li key={index} data-state={step===index+1?'active':undefined}>
      <strong>블록 {index+1}</strong><small>평문 {row.plain}</small>
      <small>{mode==='CBC'?(index===0?'IV와 연결':`블록 ${index}의 출력과 연결`):'다른 블록과 독립'}</small>
      <strong>{step>index?`출력 ${row.output}`:'처리 대기'}</strong>
    </li>)}</ol>
  </figure>
}

export function MissionSteps({step,login=false}:{step:number;login?:boolean}) {
  const labels=login?['가설','추가 증거','보호 조치','복구 검증']:['증거와 조치','정책 회귀 검증']
  return <ol className="model-steps" aria-label="미션 진행 단계">{labels.map((label,i)=><li key={label} data-state={step===i?'active':undefined}
    aria-current={step===i?'step':undefined}><strong>{label}</strong><small>{step>i?'완료':step===i?'진행 중':'대기'}</small></li>)}</ol>
}

export function QueueChart({processed,waiting,refused}:{processed:number;waiting:number;refused:number}) {
  const data=[['처리',processed],['대기',waiting],['제한',refused]] as const
  const max=Math.max(processed,waiting,refused,1)
  return <figure className="model-figure"><figcaption>가상 작업의 처리 결과</figcaption>
    <svg viewBox="0 0 400 120" role="img" aria-label={data.map(([label,value])=>`${label} ${value}건`).join(', ')}>
      {data.map(([label,value],i)=><g key={label}>
        <text x="10" y={i*38+26} fontSize="15">{label}</text>
        <rect className={i===2?'bar-alt':'bar'} x="65" y={i*38+10} width={value/max*280} height="22" rx="4"/>
        <text x={75+value/max*280} y={i*38+26} fontSize="15">{value}</text>
      </g>)}
    </svg>
  </figure>
}

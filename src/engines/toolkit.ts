const weight: Record<string, Record<string, number>> = {
 AV:{N:.85,A:.62,L:.55,P:.2}, AC:{L:.77,H:.44}, UI:{N:.85,R:.62},
 C:{N:0,L:.22,H:.56}, I:{N:0,L:.22,H:.56}, A:{N:0,L:.22,H:.56},
}
export function cvss31(input:string) {
 const [format,...parts]=input.trim().split('/')
 const names=['AV','AC','PR','UI','S','C','I','A']
 const metric: Record<string,string>={}
 if(format!=='CVSS:3.1' || parts.length!==8) throw new Error('CVSS:3.1 기본 벡터의 메트릭 8개를 입력하세요.')
 for(const part of parts){
  const [key,value,...tail]=part.split(':')
  if(!names.includes(key)||key in metric||tail.length||!value) throw new Error('잘못된 CVSS 메트릭입니다.')
  metric[key]=value
 }
 if(!['N','L','H'].includes(metric.PR)||!['U','C'].includes(metric.S)||
    Object.entries(weight).some(([key,values])=>!Object.hasOwn(values,metric[key]))) throw new Error('잘못된 CVSS 메트릭 값입니다.')
 const changed=metric.S==='C'
 const impactSub=1-(1-weight.C[metric.C])*(1-weight.I[metric.I])*(1-weight.A[metric.A])
 const impact=changed?7.52*(impactSub-.029)-3.25*(impactSub-.02)**15:6.42*impactSub
 if(impact<=0)return 0
 const pr=metric.PR==='N'?.85:metric.PR==='L'?(changed?.68:.62):(changed?.50:.27)
 const exploitability=8.22*weight.AV[metric.AV]*weight.AC[metric.AC]*pr*weight.UI[metric.UI]
 const exact=Math.round(Math.min((impact+exploitability)*(changed?1.08:1),10)*100000)
 return Math.ceil(exact/10000)/10
}
export function cidr(input:string) {
 const match=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(input.trim())
 if(!match)throw new Error('IPv4 주소/접두사 형식을 입력하세요.')
 const bytes=match.slice(1,5).map(Number), prefix=Number(match[5])
 if(prefix>32||bytes.some(value=>value>255))throw new Error('IPv4 옥텟과 접두사 범위를 확인하세요.')
 const address=bytes.reduce((number,byte)=>number*256+byte,0)
 const size=2**(32-prefix), start=Math.floor(address/size)*size, end=start+size-1
 const dotted=(number:number)=>[24,16,8,0].map(shift=>(number>>>shift)&255).join('.')
 return `네트워크: ${dotted(start)}\n범위 마지막: ${dotted(end)}\n호스트: ${dotted(start+(prefix<31?1:0))} – ${dotted(end-(prefix<31?1:0))}`
}
export async function runTool(id:string, input:string, hash='SHA-256') {
 if(!input.trim())throw new Error('입력값을 확인하세요.')
 if(new TextEncoder().encode(input).length>256*1024)throw new Error('입력은 256 KiB까지 사용할 수 있습니다.')
 switch(id) {
  case 'T02': {
   const digest=await crypto.subtle.digest(hash,new TextEncoder().encode(input))
   return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('')
  }
  case 'T03': {
   const segments=input.trim().split('.')
   if(segments.length!==3||segments.some(segment=>!/^[\w-]*$/.test(segment)))throw new Error('JWT 형식은 점으로 구분된 세 부분입니다.')
   const decode=(segment:string)=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(segment.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0)))) as unknown
   try{
    const [header,payload]=segments.slice(0,2).map(decode)
    if(!header||typeof header!=='object'||Array.isArray(header)||!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error()
    return JSON.stringify({header,payload},null,2)
   }catch{throw new Error('헤더와 페이로드가 올바른 UTF-8 JSON 객체인지 확인하세요.')}
  }
  case 'T04': return cidr(input)
  case 'T05': {
   const lines=input.split(/\r?\n/).filter(line=>line.trim())
   const headers=lines.flatMap(line=>{
    const match=/^([!#$%&'*+.^_`|~0-9A-Za-z-]+):\s*(.*)$/.exec(line)
    return match ? [[match[1].toLowerCase(),match[2]] as const] : []
   })
   if(!headers.length) throw new Error('이름: 값 형식의 응답 헤더를 입력하세요.')
   const keys=new Set(headers.map(([key])=>key))
   const checks=['Content-Security-Policy','X-Content-Type-Options','Strict-Transport-Security','Referrer-Policy','Permissions-Policy']
     .map(name=>`${name}: ${keys.has(name.toLowerCase())?'값·적용 범위 검토':'헤더 없음 · 적용 필요성 검토'}`)
   const cookies=headers.filter(([name])=>name==='set-cookie')
   cookies.forEach(([,value],index)=>{
    const attributes=new Map(value.split(';').slice(1).map(part=>{
      const boundary=part.indexOf('=')
      return boundary<0?[part.trim().toLowerCase(),'']:[part.slice(0,boundary).trim().toLowerCase(),part.slice(boundary+1).trim().toLowerCase()]
    }))
    const sameSite=attributes.get('samesite')
    const site=['strict','lax','none'].includes(sameSite??'') ? sameSite : '미설정 또는 확인 필요'
    checks.push(`쿠키 ${index+1}: Secure ${attributes.has('secure')?'있음':'검토'}, HttpOnly ${attributes.has('httponly')?'있음':'검토'}, SameSite ${site}`)
    if(sameSite==='none'&&!attributes.has('secure')) checks.push('SameSite=None 쿠키의 Secure 속성을 확인하세요.')
    if(attributes.has('domain')) checks.push('Domain 범위가 필요한 호스트에 한정되는지 확인하세요.')
   })
   if(lines.some(line=>!/^HTTP\/\d(?:\.\d)? \d{3}(?: |$)/.test(line)) && headers.length<lines.filter(line=>!line.startsWith('HTTP/')).length) checks.push('형식이 맞지 않는 줄은 판정에서 제외했습니다.')
   return checks.join('\n')
  }
  case 'T06': return cvss31(input).toFixed(1)
  case 'T07': {
   return parseTimeline(input).map(row=>`${row.time} ${row.event}`).join('\n')
  }
  case 'T08': return `${input}\n\n`+['스푸핑: 주체를 어떻게 확인하나요?','변조: 변경 권한과 무결성을 어떻게 검증하나요?','부인: 감사 기록은 어떻게 보존하나요?','정보 공개: 가장 좁은 데이터 공개 범위는?','서비스 거부: 정상 요청의 처리 예산은?','권한 상승: 역할마다 필요한 최소 권한은?'].join('\n')
  default: throw new Error('지원하지 않는 도구입니다.')
 }
}

export function textEncoding(input:string, mode:'url-encode'|'url-decode'|'hex-encode'|'hex-decode') {
 if(!input.length)throw new Error('변환할 값을 입력하세요.')
 if(input.length>262144)throw new Error('입력이 너무 큽니다.')
 try {
  if(mode==='url-encode')return encodeURIComponent(input)
  if(mode==='url-decode')return decodeURIComponent(input)
  if(mode==='hex-encode')return Array.from(new TextEncoder().encode(input),byte=>byte.toString(16).padStart(2,'0')).join('')
  if(!/^(?:[0-9a-fA-F]{2})+$/.test(input))throw new Error()
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(input.match(/../g)!,pair=>parseInt(pair,16)))
 } catch { throw new Error('인코딩 형식이나 UTF-8 입력을 확인하세요.') }
}

export function parseTimeline(input: string) {
  const lines=input.trim().split(/\r?\n/)
  if(lines.length>2000) throw new Error('최대 2,000줄까지 사용할 수 있습니다.')
  return lines.map((line,index)=>{
    const match=/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z) (.+)$/.exec(line)
    const date=match ? new Date(match[1]) : null
    if(!match || !date || !Number.isFinite(date.getTime()) || date.toISOString()!==match[1].replace('Z','.000Z')) {
      throw new Error(`${index+1}행의 UTC 시간 또는 이벤트 형식을 확인하세요.`)
    }
    return { time:match[1], event:match[2] }
  }).sort((a,b)=>a.time.localeCompare(b.time))
}

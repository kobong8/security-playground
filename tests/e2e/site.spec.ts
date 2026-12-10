import { expect, test } from '@playwright/test'

test('main menus, detail reload, keyboard and responsive screenshots', async ({ page }, info) => {
  const consoleErrors: string[] = []
  page.on('pageerror', error => consoleErrors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: '주 메뉴' })
  await expect(nav.getByRole('link')).toHaveCount(7)
  for (const name of ['Academy', 'Playground', 'Incident Archive', 'Security Toolkit', 'My Progress', 'Overview']) {
    await nav.getByRole('link', { name: new RegExp(name) }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  await page.getByRole('searchbox').fill('CBC')
  const result = page.getByRole('region', {name:'콘텐츠 검색 결과'}).getByRole('link', { name: 'ECB와 CBC', exact: true })
  await result.click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'ECB와 CBC', exact: true })).toBeVisible()
  expect(new URL(page.url()).pathname).toBe('/security-playground/')
  expect(consoleErrors).toEqual([])
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('./')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({ path: info.outputPath(`overview-${width}.png`), fullPage: true })
    if (width <= 1000) {
      const button = page.getByRole('button', { name: '메뉴', exact: true })
      await button.focus()
      await page.keyboard.press('Enter')
      await expect(nav).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(nav).toBeHidden()
      await expect(button).toBeFocused()
    }
  }
})

test('lesson and lab completion persists', async ({ page }) => {
  await page.goto('./#/academy/c06')
  await page.getByRole('radio', { name: '암호문 블록이 같다' }).check()
  await page.getByRole('radio', { name: '초기화 벡터(IV)', exact: true }).check()
  await page.getByRole('radio', { name: '아니요. 별도의 인증이 필요합니다.' }).check()
  await page.getByRole('button', { name: '답안 확인' }).click()
  await page.getByRole('link', { name: '블록 모드 실험 열기' }).click()
  await page.getByRole('button', { name: '표준 연산 검증' }).click()
  await expect(page.getByText(/CBC 표준 벡터: 첫 블록 일치/)).toBeVisible()
  for (const mode of ['CBC', 'ECB']) {
    await page.getByRole('main').getByRole('combobox').selectOption(mode)
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '다음 단계' }).click()
  }
  await page.getByRole('radio', { name: 'CBC', exact: true }).check()
  await page.getByRole('button', { name: '관찰 확인' }).click()
  await expect(page.getByText(/정답입니다. CBC는/)).toBeVisible()
  await page.goto('./#/progress')
  await expect(page.getByText(/^2\/\d+$/)).toHaveCount(2)
  await page.reload()
  await expect(page.getByText(/^2\/\d+$/)).toHaveCount(2)
})

test('Base64 tool errors, round trip, copy and no input persistence', async ({ page, context, browserName }) => {
  const marker = '가상 입력 sample-4927'
  const requests: string[] = []
  page.on('request', request => requests.push(request.url() + (request.postData() ?? '')))
  if(browserName==='chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./#/toolkit/t01')
  await page.getByRole('button', { name: '변환', exact: true }).click()
  await expect(page.getByText('변환할 값을 입력하세요.')).toBeVisible()
  await page.getByLabel('입력', { exact: true }).fill(marker)
  await page.getByRole('button', { name: '변환', exact: true }).click()
  const output = await page.getByLabel('결과', { exact: true }).inputValue()
  expect(output).toBe(Buffer.from(marker).toString('base64'))
  await page.getByRole('button', { name: '결과 복사' }).click()
  if(browserName==='chromium') await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(output)
  await page.getByRole('main').getByRole('combobox').selectOption('decode')
  await page.getByLabel('입력', { exact: true }).fill('??')
  await page.getByRole('button', { name: '변환', exact: true }).click()
  await expect(page.getByText(/표준 Base64 형식을 확인하세요/)).toBeVisible()
  await page.getByLabel('입력', { exact: true }).fill(output)
  await page.getByRole('button', { name: '변환', exact: true }).click()
  await expect(page.getByLabel('결과', { exact: true })).toHaveValue(marker)
  await page.getByRole('button', { name: '초기화' }).click()
  await expect(page.getByLabel('입력', { exact: true })).toHaveValue('')
  expect(requests.every(url => url.startsWith('http://127.0.0.1:4173/') && !url.includes(marker) && !url.includes(output))).toBe(true)
  expect(await page.evaluate(async () => ({ local: localStorage.length, session: sessionStorage.length,
    records: await new Promise<number>((resolve, reject) => {
      const request = indexedDB.open('security-playground-progress')
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const database = request.result
        const count = database.transaction('progress').objectStore('progress').count()
        count.onsuccess = () => { resolve(count.result); database.close() }
        count.onerror = () => reject(count.error)
      }
    }) }))).toEqual({ local: 0, session: 0, records: 0 })
})

test('object authorization experiment checks both allowed and denied access', async ({ page }) => {
  await page.goto('./#/playground/l10')
  await page.getByLabel('요청자').selectOption('other')
  await page.getByRole('button', { name: '정책 판정' }).click()
  await expect(page.getByText('거부: 객체 소유권이 일치하지 않습니다.')).toBeVisible()
  await page.getByLabel('요청자').selectOption('self')
  await page.getByRole('button', { name: '정책 판정' }).click()
  await expect(page.getByText('승인: 객체 접근 정책을 통과했습니다.')).toBeVisible()
  await expect(page.getByText('완료', { exact: true })).toBeVisible()
})

test('markdown lesson search, Academy filters and bookmark persistence',async({page})=>{
 await page.goto('./#/academy')
 await page.getByLabel('분야',{exact:true}).selectOption('보안 개론')
 await page.getByLabel('난이도',{exact:true}).selectOption('basic')
 await expect(page.getByRole('heading',{name:'보안 검증의 증거'})).toBeVisible()
 await expect(page.getByRole('heading',{name:'ECB와 CBC'})).toHaveCount(0)
 await page.getByRole('searchbox').fill('보안 검증의 증거')
 await page.getByRole('link',{name:'보안 검증의 증거',exact:true}).click()
 await expect(page.getByRole('heading',{name:/성공 사례만으로 부족/})).toBeVisible()
 await expect(page.getByRole('link',{name:'인증과 인가, 최소 권한'})).toBeVisible()
 await page.getByRole('button',{name:'북마크 추가'}).click()
 await expect(page.getByText('북마크를 저장했습니다.',{exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('button',{name:'북마크 해제'})).toBeVisible()
 await page.getByRole('navigation').getByRole('link',{name:/My Progress/}).click()
 await expect(page.getByRole('button',{name:'북마크 제거'})).toBeVisible()
})

test('cookie checks, timeline filter and report export remain local',async({page})=>{
 await page.goto('./#/toolkit/t05')
 await page.getByLabel('입력').fill('Set-Cookie: session=synthetic; HttpOnly; SameSite=None')
 await page.getByRole('button',{name:'계산',exact:true}).click()
 await expect(page.getByLabel('결과')).toHaveValue(/SameSite=None 쿠키의 Secure/)
 expect(await page.getByLabel('결과').inputValue()).not.toContain('synthetic')
 await page.goto('./#/toolkit/t07')
 await page.getByRole('button',{name:'예제 입력'}).click()
 await page.getByRole('button',{name:'계산',exact:true}).click()
 await page.getByLabel('이벤트 검색').fill('LOGIN')
 await expect(page.getByRole('row',{name:/LOGIN_FAILED/})).toBeVisible()
 await expect(page.getByRole('row',{name:/EXPORT_REQUEST/})).toHaveCount(0)
 await page.goto('./#/toolkit/t08')
 await page.getByRole('button',{name:'예제 입력'}).click()
 await page.getByRole('button',{name:'계산',exact:true}).click()
 await page.getByLabel('잔여 위험').fill('가상의 승인 지연')
 const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'STRIDE 보고서 내보내기'}).click()])
 expect(file.suggestedFilename()).toBe('stride-review.txt')
})

test('representative routes have no automated WCAG A/AA violations',async({page})=>{
 const {default:AxeBuilder}=await import('@axe-core/playwright')
 for(const route of ['#/','#/academy/f04','#/playground/l09','#/playground/l10','#/incidents/i03','#/toolkit/t07','#/progress']){
  await page.goto('./'+route)
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()
  expect(results.violations.map(item=>({id:item.id,targets:item.nodes.map(node=>node.target)})),route).toEqual([])
 }
})

test('global glossary, persistent dark theme and interactive incident visualization', async ({page},info)=>{
  await page.goto('./#/incidents/i01')
  await expect(page.getByRole('img',{name:/합성 로그 발생 수/})).toBeVisible()
  await page.getByRole('button',{name:'09:04 · 1건'}).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('내보내기 요청이 기록됨. 완료 여부는 기록에 없음')).toBeVisible()
  await page.getByRole('searchbox',{name:'콘텐츠와 용어 검색'}).fill('Cipher Block Chaining')
  const terms=page.getByRole('region',{name:'용어 검색 결과'})
  await expect(terms.getByText('Cipher Block Chaining',{exact:true})).toBeVisible()
  await terms.getByRole('link',{name:/ECB와 CBC/}).click()
  await expect(page.getByRole('heading',{name:'그림에서 무엇이 새어 나올까?'})).toBeVisible()
  await page.getByLabel('화면 테마').selectOption('dark')
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
  await page.reload()
  await expect(page.getByLabel('화면 테마')).toHaveValue('dark')
  await page.setViewportSize({width:360,height:850})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('searchbox',{name:'콘텐츠와 용어 검색'}).fill('무결성')
  await expect(terms).toBeVisible()
  await page.getByRole('link',{name:'전체 용어 사전 열기'}).click()
  await expect(page.getByRole('heading',{name:'보안 용어 사전'})).toBeVisible()
  await page.getByRole('searchbox',{name:'용어 검색',exact:true}).fill('일회용 패드')
  await expect(page.getByText('One-Time Pad',{exact:true})).toBeVisible()
  await page.screenshot({path:info.outputPath('glossary-dark-360.png')})
  const {default:AxeBuilder}=await import('@axe-core/playwright')
  for (const route of ['#/glossary','#/','#/playground/l03','#/incidents/i01']){
    await page.goto('./'+route)
    await expect(page.getByRole('heading',{level:1})).toBeVisible()
    const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    expect(results.violations.map(item=>({id:item.id,targets:item.nodes.map(node=>node.target)})),route).toEqual([])
  }
  await page.getByLabel('화면 테마').selectOption('system')
  await page.emulateMedia({colorScheme:'dark'})
  expect(await page.locator('html').evaluate(node=>getComputedStyle(node).colorScheme)).toBe('dark')
  await page.emulateMedia({colorScheme:'light'})
  expect(await page.locator('html').evaluate(node=>getComputedStyle(node).colorScheme)).toBe('light')
})

test('cipher chapters render diagrams and labeled AES states on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#/academy/c04')
  await expect(page.getByText('그림 1. DES의 전체 흐름과 한 라운드 내부')).toBeVisible()
  await expect(page.getByText('K₂로 DES 복호화', { exact: true })).toBeVisible()

  await page.goto('./#/academy/c05')
  const shifted = page.getByRole('table', { name: 'ShiftRows 적용 후' })
  await expect(shifted.getByRole('row').nth(1).getByRole('cell')).toHaveText(['05', '09', '0d', '01'])
  await expect(page.getByText('그림 2. AES-128에서 키를 결합하는 시점과 최종 라운드')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('textbook diagrams, comparison tables and activity instructions render on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./#/academy/n02')
  await expect(page.getByText(/^그림 1\. 192.0.2.37/)).toBeVisible()
  await expect(page.getByRole('table', { name: '표 1. 조건과 결과 비교' }).getByText('.33–.62')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.goto('./#/incidents/i05')
  await expect(page.getByText('설치·관리 시스템 대조', { exact: true })).toBeVisible()

  for (const [route, step] of [
    ['playground/l08', '평소 처리량 확인'],
    ['incidents/i01', '타임라인에서 관찰 추출'],
    ['toolkit/t04', 'IPv4 주소와 접두사 입력'],
  ]) {
    await page.goto(`./#/${route}`)
    const guide = page.locator('details.activity-guide')
    await guide.locator('summary').click()
    await expect(guide.getByText(step, { exact: true })).toBeVisible()
  }
})

test('beginner path starts at CIA and teaches XOR, ECB leakage and GCM interactively', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 })
  await page.goto('./')
  await page.getByRole('link', { name: /학습 시작하기/ }).click()
  await expect(page.getByRole('heading', { name: 'CIA와 보안 위험', level: 1 })).toBeVisible()
  for (const heading of ['1. 기밀성', '2. 무결성', '3. 가용성']) {
    await expect(page.getByRole('heading', { name: new RegExp(heading) })).toBeVisible()
  }
  await expect(page.getByRole('link', { name: /다음 · 인증과 인가/ })).toBeVisible()

  await page.goto('./#/academy/c02')
  const input = page.getByRole('textbox', { name: '입력 비트열' })
  await input.fill('1111')
  await page.getByRole('textbox', { name: '마스크 비트열' }).fill('1010')
  await expect(page.getByText('1111 ⊕ 1010 = 0101 · 복원 결과 1111')).toBeVisible()
  await input.fill('1020')
  await expect(page.getByText(/네 자리가 필요합니다/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.goto('./#/academy/c06')
  await expect(page.getByRole('img', { name: /윤곽 모양이 평문과 같습니다/ })).toBeVisible()
  await page.getByRole('link', { name: /다음 · AES-GCM/ }).click()
  for (const target of ['인증 태그', '암호문 본문', '연관 데이터(AAD)']) {
    await page.getByRole('radio', { name: target, exact: true }).check()
    await page.getByRole('button', { name: '원본과 변경본 검증' }).click()
    await expect(page.getByText(/원본: 인증 성공.*변경본: 인증 실패/)).toBeVisible()
  }

  await page.goto('./#/academy/a01')
  await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다' })).toBeVisible()
})

test('glossary index opens shareable letters and distinguishes identical abbreviations', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 820 })
  await page.goto('./#/glossary')
  const index = page.getByRole('navigation', { name: '용어 색인' })
  await index.getByRole('link', { name: 'ㄱ', exact: true }).click()
  await expect(index.getByRole('link', { name: 'ㄱ', exact: true })).toHaveAttribute('aria-current', 'true')
  await expect(page.getByRole('link', { name: /CIA 기밀성/ })).toBeVisible()
  await page.getByRole('link', { name: '영문 A–Z' }).click()
  await index.getByRole('link', { name: '0–9', exact: true }).click()
  await expect(page.getByRole('link', { name: /3DES 삼중 DES/ })).toBeVisible()
  await index.getByRole('link', { name: 'O', exact: true }).click()
  await expect(page.getByRole('link', { name: 'OTP 일회용 비밀번호' })).toBeVisible()
  await page.getByRole('link', { name: 'OTP 일회용 패드' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'OTP · 일회용 패드' })).toBeVisible()
  await page.getByRole('link', { name: '색인으로 돌아가기' }).click()
  await expect(index.getByRole('link', { name: 'O', exact: true })).toHaveAttribute('aria-current', 'true')
  await page.getByRole('searchbox', { name: '용어 검색', exact: true }).fill('초기화 벡터')
  await expect(page.getByRole('link', { name: 'IV 초기화 벡터' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('tool cards open tutorials and packet and queue labs show decisions over time', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 850 })
  await page.goto('./#/toolkit')
  await page.getByRole('link', { name: /Wireshark로 패킷 읽기/ }).click()
  await expect(page.getByRole('heading', { name: 'Wireshark로 패킷 읽기' })).toBeVisible()
  await page.getByLabel('프로토콜 표시 필터').selectOption('TCP')
  await expect(page.getByText('6개 중 3개 표시')).toBeVisible()
  await page.getByRole('button', { name: /SYN-ACK/ }).click()
  await expect(page.getByText(/서버 순서 번호는 400/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.goto('./#/playground/l05')
  await page.getByRole('checkbox', { name: '첫 SYN-ACK 유실' }).check()
  await page.getByRole('button', { name: 'SYN 보내기', exact: true }).click()
  await page.getByRole('button', { name: 'SYN-ACK 보내기', exact: true }).click()
  await expect(page.getByText('연결 상태 · 서버 응답 대기')).toBeVisible()
  await page.getByRole('button', { name: 'SYN-ACK 재전송' }).click()
  await page.getByRole('button', { name: 'ACK 보내기', exact: true }).click()
  await expect(page.getByText('연결 상태 · 연결 성립')).toBeVisible()

  await page.goto('./#/playground/l08')
  const advance = page.getByRole('button', { name: '한 구간 진행' })
  await advance.click()
  await advance.click()
  await expect(page.getByText('2구간 · 처리 5건 · 대기 4건 · 거부 4건')).toBeVisible()
  await page.getByRole('slider', { name: /새 요청 수/ }).fill('0')
  await advance.click()
  await expect(page.getByText('3구간 · 처리 4건 · 대기 0건 · 거부 0건')).toBeVisible()

  await page.goto('./#/incidents')
  await page.getByRole('link', { name: /CrowdStrike Falcon 업데이트 장애/ }).click()
  await expect(page.getByRole('table', { name: /시점별로 분리할 사건/ })).toBeVisible()
  await page.goto('./#/missions/m02')
  await expect(page.getByRole('heading', { name: '페이지를 찾을 수 없습니다' })).toBeVisible()
})

test('foundation labs expose distinct controls and observable results', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 850 })
  await page.goto('./#/playground/l01')
  const restore = page.getByRole('button', { name: '같은 마스크로 복원' })
  await expect(restore).toBeDisabled()
  await page.getByRole('button', { name: '마스크 2의 자리 뒤집기' }).click()
  await page.getByRole('button', { name: '마스크 1의 자리 뒤집기' }).click()
  await restore.click()
  await expect(page.getByText(/복원 결과 0101/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.goto('./#/playground/l02')
  const rounds = page.getByRole('table', { name: 'Feistel 라운드 상태' })
  await page.getByRole('button', { name: '다음 라운드' }).click()
  await expect(rounds.getByRole('row').last().getByRole('cell')).toHaveText(['1001', '1000'])
  await page.getByRole('button', { name: '한 단계 되감기' }).click()
  await expect(rounds.getByRole('row')).toHaveCount(2)

  await page.goto('./#/playground/l04')
  await page.getByRole('button', { name: '요약값 나란히 비교' }).click()
  await expect(page.getByText(/64자리 중 [1-9][0-9]*자리가 다릅니다/)).toBeVisible()
  await page.getByRole('textbox', { name: '비교 문장' }).fill('abc')
  await page.getByRole('button', { name: '요약값 나란히 비교' }).click()
  await expect(page.getByText(/64자리 중 0자리가 다릅니다/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)

  await page.goto('./#/playground/l06')
  const lookup = page.getByRole('button', { name: 'lesson.example 조회' })
  await lookup.click()
  await page.getByRole('button', { name: '서버 주소 변경' }).click()
  await lookup.click()
  const dns = page.getByRole('table', { name: '최근 DNS 조회 결과' })
  await expect(dns.getByRole('row').last().getByRole('cell')).toHaveText(['192.0.2.10', '캐시 사용'])
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: '5초 진행' }).click()
  await lookup.click()
  await expect(dns.getByRole('row').last().getByRole('cell')).toHaveText(['192.0.2.20', '가상 서버 조회'])

  await page.goto('./#/playground/l07')
  await page.getByRole('button', { name: '사례 2', exact: true }).click()
  await page.getByLabel('검증 결과 예측').selectOption('호스트 불일치')
  await page.getByRole('button', { name: '근거 대조하기' }).click()
  await expect(page.getByText('정답 · 호스트 불일치')).toBeVisible()

  await page.goto('./#/playground/l09')
  const preview = page.locator('.confirm').filter({ has: page.getByRole('heading', { name: '고객 화면 미리보기' }) })
  await expect(preview).toContainText('<strong>환영합니다</strong>')
  await page.getByRole('button', { name: '허용된 서식으로 보기' }).click()
  await expect(preview.locator('strong')).toHaveText('환영합니다')
})

import { expect, test } from '@playwright/test'

test('seven menus, detail reload, keyboard and responsive screenshots', async ({ page }, info) => {
  const consoleErrors: string[] = []
  page.on('pageerror', error => consoleErrors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: '주 메뉴' })
  await expect(nav.getByRole('link')).toHaveCount(7)
  for (const name of ['Academy', 'Playground', 'Cyber Mission', 'Incident Archive', 'Security Toolkit', 'My Progress', 'Overview']) {
    await nav.getByRole('link', { name: new RegExp(name) }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }
  await page.getByRole('searchbox').fill('CBC')
  await page.getByRole('link', { name: 'ECB와 CBC', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'ECB와 CBC', exact: true })).toBeVisible()
  expect(new URL(page.url()).pathname).toBe('/security-playground/')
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
  expect(consoleErrors).toEqual([])
})

test('lesson, lab, mission and XP persistence', async ({ page }) => {
  await page.goto('./#/academy/c06')
  await page.getByRole('radio', { name: '암호문 블록이 같다' }).check()
  await page.getByRole('radio', { name: '초기화 벡터(IV)', exact: true }).check()
  await page.getByRole('radio', { name: '아니요. 별도의 인증이 필요합니다.' }).check()
  await page.getByRole('button', { name: '답안 확인' }).click()
  await page.getByRole('link', { name: '블록 모드 실험 열기' }).click()
  await page.getByRole('button', { name: '표준 연산 검증' }).click()
  await expect(page.getByText(/CBC 표준 벡터: 첫 블록 일치/)).toBeVisible()
  for (const mode of ['CBC', 'ECB']) {
    await page.getByRole('combobox').selectOption(mode)
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '다음 단계' }).click()
  }
  await page.getByRole('radio', { name: 'CBC', exact: true }).check()
  await page.getByRole('button', { name: '관찰 확인' }).click()
  for (let retry = 0; retry < 2; retry++) {
    await page.goto('./#/missions/m02')
    const reset = page.getByRole('button', { name: '다시 풀기' })
    if (await reset.isVisible()) await reset.click()
    for (const [i, answer] of [0, 1, 2, 0].entries()) {
      await page.getByRole('radio').nth(answer).check()
      await page.getByRole('button', { name: '결정 제출' }).click()
      await page.getByRole('button', { name: i === 3 ? '미션 완료' : '다음 결정' }).click()
    }
    await expect(page.getByRole('link', { name: '150 XP' })).toBeVisible()
    await page.getByRole('link', { name: '진도 확인' }).click()
  }
  await page.reload()
  await expect(page.getByRole('heading', { name: '내 진도' })).toBeVisible()
  await expect(page.getByText(/^3\/\d+$/)).toHaveCount(2)
  await expect(page.getByRole('link', { name: '150 XP' })).toBeVisible()
})

test('Base64 tool errors, round trip, copy and no input persistence', async ({ page, context }) => {
  const marker = '가상 입력 sample-4927'
  const requests: string[] = []
  page.on('request', request => requests.push(request.url() + (request.postData() ?? '')))
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./#/toolkit/t01')
  await page.getByRole('button', { name: '변환', exact: true }).click()
  await expect(page.getByText('변환할 값을 입력하세요.')).toBeVisible()
  await page.getByLabel('입력', { exact: true }).fill(marker)
  await page.getByRole('button', { name: '변환', exact: true }).click()
  const output = await page.getByLabel('결과', { exact: true }).inputValue()
  expect(output).toBe(Buffer.from(marker).toString('base64'))
  await page.getByRole('button', { name: '결과 복사' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(output)
  await page.getByRole('combobox').selectOption('decode')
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

test('defensive approval model and new mission require positive regression verification', async ({page})=>{
  await page.goto('./#/playground/l10')
  await page.getByLabel('요청자').selectOption('other')
  await page.getByRole('button',{name:'정책 판정'}).click()
  await expect(page.getByText('거부: 객체 소유권이 일치하지 않습니다.')).toBeVisible()
  await page.goto('./#/missions/m03')
  await page.getByRole('button',{name:/대상 객체 소유권/}).click()
  await page.getByRole('button',{name:/화면이 열리는 것만/}).click()
  await expect(page.getByRole('link',{name:'0 XP'})).toBeVisible()
  await page.getByRole('button',{name:/소유자 허용과 무관한 사용자 거부/}).click()
  await expect(page.getByRole('link',{name:'250 XP'})).toBeVisible()
  await page.getByRole('button',{name:'다시 풀기'}).click()
  await page.getByRole('button',{name:/대상 객체 소유권/}).click()
  await page.getByRole('button',{name:/소유자 허용과 무관한 사용자 거부/}).click()
  await expect(page.getByRole('link',{name:'250 XP'})).toBeVisible()
})

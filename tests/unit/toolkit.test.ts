import { expect, it } from 'vitest'
import { cidr, cvss31, parseTimeline, runTool, textEncoding } from '../../src/engines/toolkit'
it('handles point-to-point, single-host and invalid IPv4 ranges',()=>{
 expect(cidr('192.0.2.1/31')).toContain('192.0.2.0 – 192.0.2.1')
 expect(cidr('192.0.2.1/32')).toContain('192.0.2.1 – 192.0.2.1')
 expect(()=>cidr('256.0.0.1/24')).toThrow()
})
it('checks CVSS bounds and versions',()=>{
 expect(cvss31('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H')).toBe(9.8)
 expect(cvss31('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H')).toBe(10)
 expect(cvss31('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N')).toBe(0)
 expect(()=>cvss31('CVSS:4.0/AV:N')).toThrow()
})
it('uses standard digest and orders UTC log records',async()=>{
 expect(await runTool('T02','abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
 expect(await runTool('T07','2026-12-09T09:04:00Z B\n2026-12-09T09:01:00Z A')).toMatch(/^2026-12-09T09:01:00Z A/)
})

it('round trips percent encoding and hex without interpreting HTML',()=>{
 const value='<a>한글</a>'
 expect(textEncoding(textEncoding(value,'url-encode'),'url-decode')).toBe(value)
 expect(textEncoding(textEncoding(value,'hex-encode'),'hex-decode')).toBe(value)
 expect(()=>textEncoding('ff','hex-decode')).toThrow()
})

it('checks pasted cookie policy without echoing cookie values', async()=>{
 const output=await runTool('T05','Set-Cookie: sid=synthetic-secret; HttpOnly; SameSite=None')
 expect(output).toContain('SameSite=None 쿠키의 Secure')
 expect(output).not.toContain('synthetic-secret')
 expect(()=>parseTimeline('2026-02-30T09:04:00Z Invalid')).toThrow('1행')
})

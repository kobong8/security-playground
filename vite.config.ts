import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const policy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"

export default defineConfig({
  base: '/security-playground/',
  plugins: [react(), {
    name: 'production-csp',
    apply: 'build',
    transformIndexHtml: { order: 'pre', handler: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
    ] },
  }],
})

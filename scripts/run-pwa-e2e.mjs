import { spawn } from 'node:child_process'
import process from 'node:process'

process.env.VITE_BASE_PATH = '/react-app/'

const { build, preview } = await import('vite')

await build()

const server = await preview({
  preview: {
    host: '127.0.0.1',
    port: 4174,
    strictPort: true,
  },
})

let exitCode = 1

try {
  exitCode = await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [
        './node_modules/@playwright/test/cli.js',
        'test',
        '--config',
        'playwright.pwa.config.ts',
      ],
      { stdio: 'inherit' },
    )

    child.once('error', reject)
    child.once('exit', (code) => resolve(code ?? 1))
  })
} finally {
  await new Promise((resolve, reject) => {
    server.httpServer.close((error) => (error ? reject(error) : resolve()))
  })
}

process.exitCode = exitCode

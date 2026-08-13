import { spawn } from 'node:child_process'
import process from 'node:process'

import { createServer } from 'vite'

const server = await createServer({
  logLevel: 'error',
  server: {
    host: '127.0.0.1',
    port: 4173,
    strictPort: true,
  },
})

let exitCode = 1

try {
  await server.listen()

  exitCode = await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ['./node_modules/@playwright/test/cli.js', 'test'],
      {
        env: {
          ...process.env,
          PLAYWRIGHT_EXTERNAL_SERVER: '1',
        },
        stdio: 'inherit',
      },
    )

    child.once('error', reject)
    child.once('exit', (code) => resolve(code ?? 1))
  })
} finally {
  await server.close()
}

process.exitCode = exitCode

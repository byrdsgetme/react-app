import process from 'node:process'

process.env.VITE_BASE_PATH = '/react-app/'

const { build } = await import('vite')
await build()

import { spawn } from 'node:child_process'

const children = []

function start(label, args) {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env: process.env })
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`[dev] ${label} stopped with code ${code}`)
  })
  children.push(child)
}

function stop() {
  for (const child of children) child.kill('SIGINT')
  process.exit(0)
}

process.on('SIGINT', stop)
process.on('SIGTERM', stop)

start('api', ['server/index.js'])
start('web', ['node_modules/vite/bin/vite.js'])

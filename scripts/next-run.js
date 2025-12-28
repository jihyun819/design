const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

const projectRoot = fs.realpathSync(path.resolve(__dirname, '..'))
const nextBin = require.resolve('next/dist/bin/next')
const args = process.argv.slice(2)

const child = spawn(process.execPath, [nextBin, ...args], {
  cwd: projectRoot,
  stdio: 'inherit',
})

child.on('exit', (code) => process.exit(code ?? 0))

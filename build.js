import { execSync } from 'child_process'
import { rmSync, existsSync } from 'fs'
import { resolve } from 'path'

const projectRoot = resolve(process.cwd())
const distPath = resolve(projectRoot, 'dist')
const vitePath = resolve(projectRoot, 'node_modules', '.bin', 'vite.cmd')

console.log('Project root:', projectRoot)

if (existsSync(distPath)) {
  rmSync(distPath, { recursive: true, force: true })
}

console.log('Building with Vite...')
try {
  execSync(`"${vitePath}" build`, { 
    stdio: 'inherit', 
    encoding: 'utf8',
    cwd: projectRoot
  })
  console.log('Vite build completed successfully')
} catch (error) {
  console.error('Vite build failed:', error.message)
  process.exit(1)
}

console.log('Generating TypeScript declarations...')
try {
  execSync('node build-types.mjs', { 
    stdio: 'inherit', 
    encoding: 'utf8',
    cwd: projectRoot
  })
  console.log('TypeScript declarations generated successfully')
} catch (error) {
  console.error('TypeScript compilation failed:', error.message)
  process.exit(1)
}

console.log('Build complete!')
import ts from 'typescript'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname)
const configPath = path.join(projectRoot, 'tsconfig.json')

console.log('Project root:', projectRoot)
console.log('Config path:', configPath)

// Read tsconfig
const configFile = ts.readConfigFile(configPath, ts.sys.readFile)
if (configFile.error) {
  console.error('Error reading tsconfig.json:', configFile.error)
  process.exit(1)
}

const parsedConfig = ts.parseJsonConfigFileContent(
  configFile.config,
  ts.sys,
  projectRoot,
  { declaration: true, emitDeclarationOnly: true, outDir: 'dist', declarationDir: 'dist' },
  configPath
)

if (parsedConfig.errors.length > 0) {
  console.error('TSConfig errors:')
  parsedConfig.errors.forEach(e => console.error(e.messageText))
  process.exit(1)
}

console.log('Creating program...')
const program = ts.createProgram({
  rootNames: parsedConfig.fileNames,
  options: parsedConfig.options,
  projectReferences: parsedConfig.projectReferences
})

console.log('Emitting declarations...')
const emitResult = program.emit(undefined, undefined, undefined, undefined, {
  beforeDeclarations: [],
  afterDeclarations: []
})

const allDiagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics)

allDiagnostics.forEach(diagnostic => {
  if (diagnostic.file) {
    const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
    console.log(`${diagnostic.file.fileName} (${line + 1},${character + 1}): ${message}`)
  } else {
    console.log(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
  }
})

if (emitResult.emitSkipped) {
  console.error('Emit skipped due to errors')
  process.exit(1)
}

console.log('TypeScript declarations generated successfully!')
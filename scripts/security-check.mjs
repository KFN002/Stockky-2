import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const roots = ['app', 'components', 'hooks', 'lib']
const sourceExtensions = new Set(['.js', '.jsx', '.ts', '.tsx'])
const forbiddenPatterns = [
  ['dangerouslySetInnerHTML', /\bdangerouslySetInnerHTML\b/],
  ['direct innerHTML assignment', /\.innerHTML\s*=/],
  ['insertAdjacentHTML', /\.insertAdjacentHTML\s*\(/],
  ['document.write', /\bdocument\.write\s*\(/],
  ['eval', /(^|[^\w.])eval\s*\(/m],
  ['Function constructor', /\bnew\s+Function\s*\(/],
]

const files = []
const collectFiles = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) await collectFiles(entryPath)
    if (entry.isFile() && sourceExtensions.has(path.extname(entry.name))) files.push(entryPath)
  }
}

await Promise.all(roots.map(collectFiles))

const violations = []
for (const file of files) {
  const source = await readFile(file, 'utf8')
  for (const [description, pattern] of forbiddenPatterns) {
    if (pattern.test(source)) violations.push(`${file}: ${description}`)
  }
}

if (violations.length) {
  process.stderr.write(`Security regression check failed:\n${violations.join('\n')}\n`)
  process.exitCode = 1
} else {
  process.stdout.write(`Security regression check passed (${files.length} source files scanned).\n`)
}

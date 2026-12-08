import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const output = join(root, 'dist')

rmSync(output, { recursive: true, force: true })
mkdirSync(output, { recursive: true })

const files = ['index.html']
const directories = ['assets', 'src', 'styles']

files.forEach((file) => cpSync(join(root, file), join(output, file)))
directories.forEach((directory) => {
  cpSync(join(root, directory), join(output, directory), { recursive: true })
})

console.log(`Static site built in ${output}`)

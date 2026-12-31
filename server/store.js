import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { MAX_STORED } from './wish.js'

/** Small JSON-file store. Writes are queued and atomic, so a crash can't leave half a file. */
export async function createStore(file) {
  await mkdir(path.dirname(file), { recursive: true })

  let wishes = []
  try {
    wishes = JSON.parse(await readFile(file, 'utf8'))
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
  }

  let queue = Promise.resolve()
  const save = () => {
    const write = async () => {
      await writeFile(`${file}.tmp`, JSON.stringify(wishes, null, 2))
      await rename(`${file}.tmp`, file)
    }
    queue = queue.then(write, write)
    return queue
  }

  return {
    latest: (count) => wishes.slice(0, count),
    async add(wish) {
      wishes = [wish, ...wishes].slice(0, MAX_STORED)
      await save()
    },
  }
}

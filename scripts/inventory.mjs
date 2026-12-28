import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

export function inventory(root, release, { allowRootGit = !release } = {}) {
  const files = new Set()
  const errors = []
  function collect(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = join(dir, entry.name)
      if (allowRootGit && dir === root && entry.name === '.git' && !entry.isSymbolicLink()) continue
      // Never follow symlinks or allow private inputs. Only a working tree may
      // have local tools and caches. Check an export with --release before sharing.
      const privateInput = /^(\.git|\.live|\.env.*|.*\.(pem|key|p12|pfx)|.*-firebase-adminsdk-.*\.json)$/i.test(entry.name)
      const local = entry.isDirectory()
        ? /^(node_modules|__pycache__|\.venv|coverage)$/.test(entry.name)
        : /^(\.DS_Store|.*\.(py[cod]|log))$/.test(entry.name)
      if (entry.isSymbolicLink()) errors.push('Unexpected symlink ' + relative(root, file))
      else if (privateInput || (local && release)) errors.push('Local artifact ' + relative(root, file))
      else if (local) continue
      else if (entry.isDirectory()) collect(file)
      else if (entry.isFile()) files.add(file)
    }
  }
  collect(root)
  return { files, errors }
}

// Runs one of the repository's shell scripts with bash (pnpm deploy:local and
// deploy:vps). On Windows, the `bash` that a plain `bash ./deploy.sh` finds is
// usually C:\Windows\System32\bash.exe, which runs the script inside WSL: there
// ssh has neither the Windows user's keys nor ~/.ssh/config, and no IPv6, so the
// copy to the VPS fails. Git for Windows' bash shares the Windows user's SSH
// setup and reaches Docker Desktop, so that is the one used there. Set
// GIT_BASH to a bash.exe to choose another.
//
// Usage: node scripts/run-bash.mjs <script> [args...]
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

function gitBashCandidates() {
  const candidates = []
  if (process.env.GIT_BASH) candidates.push(process.env.GIT_BASH)
  try {
    // <git>/mingw64/libexec/git-core -> <git>/bin/bash.exe
    const execPath = execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim()
    candidates.push(resolve(execPath, '..', '..', '..', 'bin', 'bash.exe'))
  } catch {
    // git is not on PATH: fall back to the usual install folders.
  }
  for (const base of [
    process.env.ProgramFiles,
    process.env['ProgramFiles(x86)'],
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Programs'),
  ]) {
    if (base) candidates.push(join(base, 'Git', 'bin', 'bash.exe'))
  }
  return candidates
}

function findBash() {
  if (process.platform !== 'win32') return 'bash'
  const bash = gitBashCandidates().find((candidate) => existsSync(candidate))
  if (bash) return bash
  console.error(
    'ERROR: no se encuentra Git Bash. Instala Git for Windows o indica su bash.exe en GIT_BASH.'
  )
  process.exit(1)
}

const [script, ...args] = process.argv.slice(2)
if (!script) {
  console.error('Uso: node scripts/run-bash.mjs <script> [args...]')
  process.exit(1)
}

const result = spawnSync(findBash(), [script, ...args], { stdio: 'inherit' })
if (result.error) {
  console.error(`ERROR: ${result.error.message}`)
  process.exit(1)
}
process.exit(result.status ?? 1)

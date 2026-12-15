import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const release = fileURLToPath(new URL('../', import.meta.url))
const app = resolve(release, 'apps/web-client')
const next = resolve(app, 'node_modules/next/dist/bin/next')

if (process.versions.node.split('.')[0] !== '24') {
  console.error('Soutenir utilise Node.js 24. Ouvrez la configuration Codespaces Lisiaro Soutenir.')
  process.exit(1)
}

if (process.argv.length !== 2) {
  console.error('Aucun argument : la démo écoute uniquement sur 127.0.0.1:3001.')
  process.exit(1)
}

// The isolation applies to the automatic Next.js environment files as well.
const envFiles = ['.env', '.env.local', '.env.development', '.env.development.local']
const present = [release, app]
  .flatMap((dir) => envFiles.map((name) => resolve(dir, name)))
  .filter(existsSync)
if (present.length) {
  console.error('Démarrage refusé : utilisez un Codespace ou checkout sans fichiers d’environnement actifs.')
  console.error(present.map((path) => relative(release, path)).join('\n'))
  process.exit(1)
}

if (!existsSync(next)) {
  console.error('Dépendances absentes. Voir docs/LISIARO-SOUTENIR-CODESPACES.md pour l’installation.')
  process.exit(1)
}

// Never forward credentials, Codespaces secrets, or production feature flags.
const systemKeys = ['PATH', 'HOME', 'USER', 'SHELL', 'TERM', 'LANG', 'LC_ALL', 'TMPDIR', 'TMP', 'TEMP']
const env = Object.fromEntries(systemKeys
  .filter((name) => process.env[name] !== undefined)
  .map((name) => [name, process.env[name]]))
Object.assign(env, {
  MTC_APP_SURFACE: 'support',
  MTC_LISIARO_PREVIEW: '1',
  NEXT_PUBLIC_MTC_DATA_SOURCE: 'mock',
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:9',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'local-fixture-never',
  NEXT_TELEMETRY_DISABLED: '1',
  RAYON_NUM_THREADS: '2',
  UV_THREADPOOL_SIZE: '2',
  NODE_OPTIONS: '--max-old-space-size=768',
})

// Permit hot reload only for this Codespace’s own forwarded HTTPS origin.
if (process.env.CODESPACES === 'true') {
  const name = process.env.CODESPACE_NAME ?? ''
  const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN ?? 'app.github.dev'
  if (!/^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/.test(name) || domain !== 'app.github.dev') {
    console.error('Hôte d’aperçu Codespaces non reconnu. Aucun serveur lancé.')
    process.exit(1)
  }
  env.MTC_CODESPACE_DEV_ORIGIN = `${name}-3001.${domain}`
}

const child = spawn(process.execPath, [next, 'dev', '--turbo', '--port', '3001', '--hostname', '127.0.0.1'], {
  cwd: app,
  env,
  stdio: 'inherit',
})
const signals = { SIGHUP: 129, SIGINT: 130, SIGTERM: 143 }
for (const signal of Object.keys(signals)) {
  process.on(signal, () => child.kill(signal))
}
child.on('error', (error) => {
  console.error(error.message)
  process.exitCode = 1
})
child.on('exit', (code, signal) => {
  process.exitCode = code ?? signals[signal] ?? 1
})

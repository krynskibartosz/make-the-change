const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const child = require('node:child_process')
const ts = require('typescript')
const root = path.resolve(__dirname, '../..')
const source = path.join(root, 'apps/web-client/src/app/api/stripe-pilot')
const routes = ['init','reconcile','return','webhook']
const files = ['_operator.ts', ...routes.map(route => route + '/route.ts')]
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'stripe-pilot-test-'))
function run(...args) {
  child.execFileSync(process.execPath, args, {
    cwd: root, stdio: 'inherit',
    env: { ...process.env, NODE_PATH: [path.join(root, 'node_modules'), path.join(root, 'apps/web-client/node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) },
  })
}
try {
  const program = ts.createProgram(files.map(file => path.join(source,file)), {
    noEmit: true, strict: true, skipLibCheck: true, esModuleInterop: true,
    module: ts.ModuleKind.Preserve, moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2022.d.ts','lib.dom.d.ts'], types: ['node']
  })
  const errors = ts.getPreEmitDiagnostics(program)
  if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, {
    getCanonicalFileName: filename => filename, getCurrentDirectory: () => root, getNewLine: () => '\n',
  }))
  for (const file of files) {
    const target = path.join(out, file.replace(/\.ts$/, '.js'))
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, ts.transpileModule(fs.readFileSync(path.join(source,file),'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 }
    }).outputText)
  }
  run('docs/payment-pilot/test-webhook.cjs', path.join(out,'webhook/route.js'))
  run('docs/payment-pilot/test-operator.cjs', out)
  run('docs/payment-pilot/test-postgres.cjs')
} finally { fs.rmSync(out, { recursive: true, force: true }) }

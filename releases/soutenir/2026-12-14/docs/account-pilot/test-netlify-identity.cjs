const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { runInThisContext } = require('node:vm')
const root = resolve(__dirname, '../../apps/web-client')
const ts = createRequire(resolve(process.env.MTC_IDENTITY_TEST_TS_ROOT || root, 'package.json'))('typescript')
const source = path => readFileSync(resolve(root, 'src', path), 'utf8')
const env = { MTC_APP_SURFACE: 'support', NEXT_PUBLIC_MTC_DATA_SOURCE: 'mock', MTC_SUPPORT_NETLIFY_IDENTITY_ENABLED: '1' }
function load(path, dependencies = {}, variables = env) {
  const { outputText, diagnostics } = ts.transpileModule(source(path), {
    reportDiagnostics:true, compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
  })
  assert.equal(diagnostics.length, 0)
  const exports = {}
  runInThisContext('(function(require,exports,process){' + outputText + '\n})')(
    name => { assert.ok(name in dependencies, name); return dependencies[name] }, exports, { env:variables })
  return exports
}
const rules = load('lib/lisiaro/netlify-account-rules.ts')
const googleRules = load('lib/lisiaro/netlify-google-rules.ts')
test('password boundary covers UTF-8 bytes and confirmation parser refuses unexpected flows', () => {
  assert.equal(rules.validIdentityPassword('a'.repeat(14)),false)
  assert.equal(rules.validIdentityPassword('é'.repeat(15)),true)
  assert.equal(rules.validIdentityPassword('é'.repeat(37)),false)
  assert.equal(rules.onlyConfirmationHash('#confirmation_token=0123456789ABCDEFGHIJ'),true)
  for (const hash of ['#invite_token=0123456789ABCDEFGHIJ','#recovery_token=0123456789ABCDEFGHIJ','#confirmation_token=short','#confirmation_token=0123456789ABCDEFGHIJ&confirmation_token=0123456789ABCDEFGHIJ','#confirmation_token=0123456789ABCDEFGHIJ&next=evil']) {
    assert.equal(rules.onlyConfirmationHash(hash),false)
  }
})
function server({ host = rules.identityHost, hasCookie = true, confirmedAt = 'now', autoconfirm = false, variables = env, unreachable = false } = {}) {
  const effects = []
  const api = load('lib/lisiaro/netlify-account.ts', {
    'server-only': {}, react: { cache: fn => fn },
    'next/headers': { headers:async () => ({ get:() => host }), cookies:async () => ({ has:name => name === 'nf_jwt' && hasCookie }) },
    './netlify-account-rules':rules, './netlify-google-rules':googleRules,
    '@netlify/identity': {
      getUser:async () => { effects.push('user'); return { id:'test-member', email:'self@example.test', confirmedAt, roles:['admin'] } },
      getSettings:async () => { effects.push('settings'); if (unreachable) throw Error(); return { autoconfirm } },
    },
  }, variables)
  return { ...api, effects }
}
test('exact Netlify host, support surface and explicit flag gate account session', async () => {
  for (const input of [{ host:'lisiaro.vercel.app' }, { host:rules.identityHost + '.example.test' }, { host:'deploy-preview-123--' + rules.identityHost }, { variables:{ ...env, MTC_APP_SURFACE:'studio' } }, { variables:{ ...env, MTC_SUPPORT_NETLIFY_IDENTITY_ENABLED:undefined } }, { hasCookie:false }]) {
    const s = server(input)
    assert.equal(await s.getNetlifyMember(),null)
    assert.deepEqual(s.effects,[])
  }
})
test('server uses SDK identity, requires confirmation, and never derives Studio roles', async () => {
  assert.deepEqual(await server().getNetlifyMember(),{ id:'test-member', email:'self@example.test' })
  for (const input of [{ confirmedAt:null }, { autoconfirm:true }, { unreachable:true }]) assert.equal(await server(input).getNetlifyMember(),null)
})
test('owner extension checks Netlify subject server-side, not mutable profile fields', async () => {
  for (const ownerId of [undefined, 'different-id', 'self@example.test']) {
    assert.equal(await server({ variables: { ...env, MTC_SUPPORT_NETLIFY_OWNER_USER_ID:ownerId } }).isNetlifyMemberOwner(),false)
  }
  assert.equal(await server({ variables: { ...env, MTC_SUPPORT_NETLIFY_OWNER_USER_ID:'test-member' } }).isNetlifyMemberOwner(),true)
  assert.equal(await server({ confirmedAt:null, variables: { ...env, MTC_SUPPORT_NETLIFY_OWNER_USER_ID:'test-member' } }).isNetlifyMemberOwner(),false)
})
test('first-party login form will not put credentials in the URL before hydration', () => {
  const view = source('components/lisiaro/netlify-account-ui.tsx')
  assert.match(view,/<form method="post" onSubmit=\{submit\}/)
  assert.doesNotMatch(view,/resetPassword|recoverPassword|console\./)
})

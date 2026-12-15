const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { runInThisContext } = require('node:vm')
const root = resolve(__dirname, '../../apps/web-client')
const ts = createRequire(resolve(root, 'package.json'))('typescript')
const src = (file) => resolve(root, 'src', file)
const origin = 'https://deploy-preview-123--lisiaro-soutenir-preversion.netlify.app'
const host = new URL(origin).host
const publicOrigin = 'https://lisiaro-soutenir-preversion.netlify.app'
const provider = 'https://zypkqtrzchidkxzesvhw.supabase.co'
const base = {
  MTC_APP_SURFACE: 'support',
  NEXT_PUBLIC_MTC_DATA_SOURCE: 'mock',
  MTC_SUPPORT_MEMBER_MODE: 'email',
  MTC_SUPPORT_MEMBER_EMAIL_READY: '1',
  MTC_SUPPORT_MEMBER_ORIGIN: origin,
  MTC_SUPPORT_MEMBER_NETLIFY_RECIPE_ORIGIN: origin,
  LISIARO_SUPABASE_URL: provider,
  LISIARO_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fake-test-value',
}
function load(file, dependencies = {}, env = base) {
  const name = src(file)
  const { outputText } = ts.transpileModule(readFileSync(name,'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  runInThisContext('(function(require,exports,process){' + outputText + '\n})', { filename: name })(
    (name) => {
      if (!(name in dependencies)) throw Error('Unexpected dependency: ' + name)
      return dependencies[name]
    },
    exports, { env })
  return exports
}
function config(extra = {}, pilot = false) {
  return load('lib/lisiaro/member-config.ts', {
    'server-only': {}, '@/lib/support-pilot/config': { supportPilotEnabled: pilot },
  }, { ...base, ...extra })
}
const rules = load('lib/lisiaro/member-rules.ts')
test('one configured HTTPS deploy preview; no alias, production or fallback when armed', () => {
  assert.equal(config().memberConfigForHost(host).origin, origin)
  for (const candidate of [null, 'evil.example', 'deploy-preview-554--lisiaro-soutenir-preversion.netlify.app', new URL(publicOrigin).host, 'lisiaro.vercel.app', host + ':443']) {
    assert.equal(config().memberConfigForHost(candidate), null)
  }
  assert.equal(config({ MTC_SUPPORT_MEMBER_ORIGIN: publicOrigin }).memberConfig(), null)
  assert.equal(config({ MTC_SUPPORT_MEMBER_NETLIFY_RECIPE_ORIGIN: undefined }).memberConfig(), null)
  assert.equal(config({ MTC_SUPPORT_MEMBER_ORIGIN: undefined }).memberConfig(), null)
  for (const bad of [origin + '/', origin + '?x=1', origin.replace('https:', 'http:'), origin.replace('deploy-preview-123', 'branch-test'), origin + '.evil.example', 'https://another-site.netlify.app', origin + '\n']) {
    assert.equal(config({ MTC_SUPPORT_MEMBER_ORIGIN: bad, MTC_SUPPORT_MEMBER_NETLIFY_RECIPE_ORIGIN: bad }).memberConfig(), null)
  }
  assert.equal(config({ MTC_SUPPORT_MEMBER_ORIGIN: publicOrigin, MTC_SUPPORT_MEMBER_NETLIFY_RECIPE_ORIGIN: undefined }).memberConfig().origin, publicOrigin)
})
test('unrelated providers, real catalogue source and competing demo pilot fail closed', () => {
  assert.equal(config({}, true).memberConfig(), null)
  for (const overrides of [
    { MTC_APP_SURFACE: 'studio' }, { NEXT_PUBLIC_MTC_DATA_SOURCE: 'supabase' },
    { MTC_SUPPORT_MEMBER_MODE: undefined }, { LISIARO_SUPABASE_URL: 'https://other.supabase.co' },
    { LISIARO_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_placeholder' },
  ]) assert.equal(config(overrides).memberConfig(), null)
  assert.equal(config({ MTC_SUPPORT_MEMBER_EMAIL_READY: undefined }).memberConfig().email, false)
  assert.equal(config({ MTC_SUPPORT_MEMBER_MODE: 'login' }).memberConfig().email, false)
})
const notFound = () => { throw Error('404') }
const redirect = (url) => { throw Error(url) }
function action({ requestHost = host, env = {}, auth = {}, clientEvents = [], demoEvents = [] } = {}) {
  return load('app/[locale]/(auth)/member/actions.ts', {
    'next/headers': {
      headers: async () => ({ get: (name) => ({ host: requestHost, 'x-forwarded-host': host }[name]) }),
      cookies: async () => ({ get: () => undefined }),
    },
    'next/navigation': { notFound, redirect },
    '@/lib/mock/mock-session-server': { clearMockViewerSession: () => demoEvents.push('clear') },
    '@/lib/support-pilot/session': { signOutSupportPilot: () => demoEvents.push('signout') },
    '@/lib/lisiaro/member-config': config(env),
    '@/lib/lisiaro/member-client': { memberCookieOptions: {} },
    '@/lib/lisiaro/member-session': {
      getCurrentMember: async () => null,
      getMemberClient: async () => { clientEvents.push('client'); return { auth } },
    },
    '@/lib/lisiaro/member-rules': rules,
  }).memberAction
}
const form = () => {
  const data = new FormData()
  data.set('email', 'member-example@example.invalid')
  data.set('password', 'not-a-real-password')
  data.set('repeat', 'not-a-real-password')
  data.set('demo_profile_id', 'cannot-migrate')
  return data
}
test('register and recover use only configured localized callbacks and never copy demo fields', async () => {
  for (const locale of ['fr','en','nl']) {
    const callbacks = []
    const demoEvents = []
    const auth = {
      async signUp(input) { callbacks.push(input); return { data: { session: null } } },
      async resetPasswordForEmail(email, opts) { callbacks.push({ email, opts }) },
    }
    const a = action({ auth, demoEvents })
    await assert.rejects(a(locale, 'register', form()), { message: '/' + locale + '/member/register?status=sent' })
    await assert.rejects(a(locale, 'recover', form()), { message: '/' + locale + '/member/recover?status=sent' })
    assert.deepEqual(callbacks, [
      { email: 'member-example@example.invalid', password: 'not-a-real-password', options: { emailRedirectTo: origin + '/' + locale + '/member/confirm' } },
      { email: 'member-example@example.invalid', opts: { redirectTo: origin + '/' + locale + '/member/confirm' } },
    ])
    assert.deepEqual(demoEvents, [])
  }
})
test('blocked actions never create a member client or touch demo state even with spoofed forwarded host', async () => {
  const clients = [], demo = []
  for (const args of [{ requestHost: 'evil.example' }, { env: { MTC_SUPPORT_MEMBER_EMAIL_READY: '0' } }]) {
    const a = action({ ...args, clientEvents: clients, demoEvents: demo })
    await assert.rejects(a('fr', 'register', form()), { message: '404' })
  }
  assert.deepEqual(clients, [])
  assert.deepEqual(demo, [])
})
test('member session does not query provider on another host, even if a member cookie is presented', async () => {
  const session = load('lib/lisiaro/member-session.ts', {
    'server-only': {}, react: { cache: (f) => f },
    'next/headers': { headers: async () => ({ get: () => 'evil.example' }), cookies: async () => ({
      getAll: () => [{ name: '__Host-lisiaro-member', value: 'synthetic-cookie' }],
    }) },
    './member-config': config(),
    './member-client': { createMemberClient() { throw Error('provider contacted') } },
    './member-rules': rules,
  })
  assert.equal(await session.getMemberClient(), null)
  assert.equal(await session.getCurrentMember(), null)
})

const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { createRequire } = require('node:module')
const { resolve } = require('node:path')
const { test } = require('node:test')
const { runInThisContext } = require('node:vm')
const root = resolve(__dirname, '../../apps/web-client')
const ts = createRequire(resolve(process.env.MTC_IDENTITY_TEST_TS_ROOT || root, 'package.json'))('typescript')
const source = path => readFileSync(resolve(root, 'src', path), 'utf8')
const env = { MTC_APP_SURFACE:'support', NEXT_PUBLIC_MTC_DATA_SOURCE:'mock', MTC_SUPPORT_NETLIFY_IDENTITY_ENABLED:'1', MTC_SUPPORT_NETLIFY_GOOGLE_ENABLED:'1' }
function load(path, dependencies = {}, variables = env, browser = {}) {
  const { outputText, diagnostics } = ts.transpileModule(source(path), {
    reportDiagnostics:true, compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
  })
  assert.equal(diagnostics.length, 0)
  const exports = {}
  runInThisContext('(function(require,exports,process,window,sessionStorage){' + outputText + '\n})')(
    name => { assert.ok(name in dependencies, name); return dependencies[name] }, exports, { env:variables }, browser.window, browser.sessionStorage)
  return exports
}
const rules = load('lib/lisiaro/netlify-account-rules.ts')
const google = load('lib/lisiaro/netlify-google-rules.ts')
const nonce = 'c0ffee00-cafe-4b00-b000-123456789012'
const settings = { autoconfirm:false, providers:{ google:true } }
const member = { provider:'google', id:'synthetic-google-member', confirmedAt:'now', email:'example.fixture@gmail.com' }
const authFragment = '#access_token=header.payload.signature&refresh_token=synthetic-fixture-token&expires_in=3600&token_type=bearer'
const attempt = (phase, timestamp = Date.now()) => JSON.stringify({ nonce, timestamp, phase })

test('rejects unverified and non-Gmail Google sessions and disallows autoconfirm', () => {
  assert.equal(google.isGoogleIdentity(member),true)
  for (const user of [null, { ...member, confirmedAt:undefined }, { ...member, provider:'email' }, { ...member, email:'fixture@example.test' }]) {
    assert.equal(google.isGoogleIdentity(user),false)
  }
  assert.equal(google.allowsNetlifyGoogle(settings),true)
  assert.equal(google.allowsNetlifyGoogle({ ...settings, autoconfirm:true }),false)
})

test('the callback requires the original phase and a fresh exact same-tab nonce', () => {
  assert.equal(google.googleAttemptMatches(attempt('started', 100),nonce,101,'started'),true)
  for (const [raw, state, now, phase] of [
    [null,nonce,101,'started'], [attempt('ready',100),nonce,101,'started'],
    [attempt('started',100),'c0ffee00-cafe-4b00-b000-123456789013',101,'started'],
    [attempt('started',100),nonce,300100,'started'], [attempt('started',100),nonce,99,'started'],
  ]) assert.equal(google.googleAttemptMatches(raw,state,now,phase),false)
})

test('the Google return parser only accepts an unambiguous SDK OAuth response', () => {
  assert.equal(google.onlyOAuthFragment(authFragment),true)
  for (const hash of ['', '#confirmation_token=synthetic-fixture', '#error=access_denied',
    authFragment + '&refresh_token=second-fixture', authFragment + '&next=https://external.test',
    authFragment.replace('bearer','notbearer'), authFragment.replace('header.payload.signature','malformed'),
  ]) assert.equal(google.onlyOAuthFragment(hash),false)
})

function server({ variables=env, host=rules.identityHost, current=member, cfg=settings }={}) {
  const effects=[]
  return { effects, ...load('lib/lisiaro/netlify-account.ts', {
    'server-only': {}, react: { cache: fn => fn },
    'next/headers': { headers:async () => ({ get:() => host }), cookies:async () => ({ has:() => true }) },
    './netlify-account-rules':rules, './netlify-google-rules':google,
    '@netlify/identity': {
      getUser:async () => { effects.push('user'); return current },
      getSettings:async () => { effects.push('settings'); return cfg },
    },
  }, variables) }
}

test('the button requires exact host, explicit authorization flag and enabled provider', async () => {
  for (const host of ['lisiaro.vercel.app', 'preview--' + rules.identityHost, null]) {
    const s = server({ host })
    assert.equal(await s.netlifyGoogleAvailableForRequest(),false)
    assert.deepEqual(s.effects,[])
  }
  const off = server({ variables:{ ...env, MTC_SUPPORT_NETLIFY_GOOGLE_ENABLED:undefined } })
  assert.equal(await off.netlifyGoogleAvailableForRequest(),false)
  assert.deepEqual(off.effects,[])
  assert.equal(await server({ cfg:{ ...settings, providers:{google:false} } }).netlifyGoogleAvailableForRequest(),false)
  const allowed = server()
  assert.equal(await allowed.netlifyGoogleAllowedForRequest(),true)
  assert.deepEqual(allowed.effects,[],'rendering the password form does not need remote provider settings')
  assert.equal(await server().netlifyGoogleAvailableForRequest(),true)
})

test('disabling Google never blocks ordinary confirmed email sessions', async () => {
  const variables = { ...env, MTC_SUPPORT_NETLIFY_GOOGLE_ENABLED:undefined }
  assert.equal(await server({ variables }).getNetlifyMember(),null)
  assert.deepEqual(await server({ variables, current:{ ...member, provider:'email' } }).getNetlifyMember(),
    { id:member.id, email:member.email })
  assert.deepEqual(await server().getNetlifyMember(),{ id:member.id, email:member.email })
  assert.equal(await server({ current:{ ...member, email:'fixture@example.test' } }).getNetlifyMember(),null)
})

async function browser({ hash = authFragment, stored = attempt('started'), sdkUser = null, result = { type:'oauth', user:member }, cfg=settings }={}) {
  const effects = []
  let current = stored
  let effect
  const fragments = []
  class AuthError extends Error {}
  const view = load('components/lisiaro/netlify-google-flow.tsx', {
    'react/jsx-runtime': { jsx:() => null, jsxs:() => null },
    react: { useRef: () => ({ current:false }), useEffect: fn => { effect=fn } },
    '@/lib/lisiaro/netlify-account-rules': rules, '@/lib/lisiaro/netlify-google-rules': google,
    '@netlify/identity': {
      AuthError, getSettings:async () => cfg, getUser:async () => sdkUser,
      oauthLogin:provider => { effects.push(provider); throw new AuthError('Redirecting to OAuth provider') },
      handleAuthCallback:async () => { effects.push('handle'); return result },
      logout:async () => effects.push('logout'),
    },
  }, env, {
    window:{
      location:{ host:rules.identityHost, hash, pathname:'/nl/member/google', search:'?attempt='+nonce, replace: path => effects.push(path) },
      history:{ state:null, replaceState:(_state,_title,href) => fragments.push(href.includes('#')) },
    },
    sessionStorage:{ getItem:() => current, setItem:(_, item) => { current=item }, removeItem:() => { current=null } },
  })
  view.NetlifyGoogleFlow({ locale:'nl', nonce })
  effect()
  await new Promise(resolve => setImmediate(resolve))
  return { effects, current, fragments }
}

test('flow switches phase before launching SDK, then consumes the attempt once and opens profile', async () => {
  const start = await browser({ hash:'', stored:attempt('ready') })
  assert.deepEqual(start.effects,['google'])
  assert.equal(JSON.parse(start.current).phase,'started')
  assert.deepEqual(await browser({stored:start.current}), {
    effects:['handle','/nl/member/netlify-account'], current:null, fragments:[false,true,false],
  })
})

test('no SDK exchange without an in-tab start or when a local session already exists', async () => {
  for (const options of [{stored:null}, {sdkUser:{ ...member, provider:'email' }}, {hash:'#error=access_denied'}]) {
    assert.deepEqual((await browser(options)).effects,['/nl/login?google=unavailable'])
  }
  assert.deepEqual((await browser({ result:{ type:'oauth', user:{...member, provider:'email'} } })).effects,
    ['handle','logout','/nl/login?google=unavailable'])
})

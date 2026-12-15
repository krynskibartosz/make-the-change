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

async function browser({ hash = authFragment, stored = attempt('started'), sdkUser = null, result = { type:'oauth', user:member }, cfg=settings, callbackThrows=false, settingsThrow=false, userThrows=false, oauthThrows=false }={}) {
  const effects = []
  const values = new Map(stored === null ? [] : [[google.googleAttemptKey,stored]])
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key,value) => values.set(key,value),
    removeItem: key => values.delete(key),
  }
  let effect
  const fragments = []
  class AuthError extends Error {}
  const view = load('components/lisiaro/netlify-google-flow.tsx', {
    'react/jsx-runtime': { jsx:() => null, jsxs:() => null },
    './netlify-auth-shell': { NetlifyAuthShell: () => null },
    react: { useRef: () => ({ current:false }), useEffect: fn => { effect=fn } },
    '@/lib/lisiaro/netlify-account-rules': rules, '@/lib/lisiaro/netlify-google-rules': google,
    '@netlify/identity': {
      AuthError, getSettings:async () => { if (settingsThrow) throw Error('synthetic fixture'); return cfg }, getUser:async () => { if (userThrows) throw Error('synthetic fixture'); return sdkUser },
      oauthLogin:provider => { effects.push(provider); throw new AuthError(oauthThrows ? 'Synthetic redirect failed' : 'Redirecting to OAuth provider') },
      handleAuthCallback:async () => { effects.push('handle'); if (callbackThrows) throw Error('sensitive fixture not persisted'); return result },
      logout:async () => effects.push('logout'),
    },
  }, env, {
    window:{
      location:{ host:rules.identityHost, hash, pathname:'/nl/member/google', search:'?attempt='+nonce, replace: path => effects.push(path) },
      history:{ state:null, replaceState:(_state,_title,href) => fragments.push(href.includes('#')) },
    },
    sessionStorage:storage,
  })
  view.NetlifyGoogleFlow({ locale:'nl', nonce })
  effect()
  await new Promise(resolve => setImmediate(resolve))
  return { effects, current:storage.getItem(google.googleAttemptKey), fragments,
    diagnostic:storage.getItem(google.googleDiagnosticKey), readDiagnostic:() => google.takeGoogleDiagnostic(storage,Date.now()) }
}

test('flow switches phase before launching SDK, then consumes the attempt once and opens profile', async () => {
  const start = await browser({ hash:'', stored:attempt('ready') })
  assert.deepEqual(start.effects,['google'])
  assert.equal(JSON.parse(start.current).phase,'started')
  const {effects, current, fragments, diagnostic} = await browser({stored:start.current})
  assert.deepEqual({effects,current,fragments,diagnostic}, {
    effects:['handle','/nl/member/netlify-account'], current:null, fragments:[false,true,false], diagnostic:null,
  })
})

test('no SDK exchange without an in-tab start or when a local session already exists', async () => {
  for (const options of [{stored:null}, {sdkUser:{ ...member, provider:'email' }}, {hash:'#error=access_denied'}]) {
    assert.deepEqual((await browser(options)).effects,['/nl/login?google=unavailable'])
  }
  assert.deepEqual((await browser({ result:{ type:'oauth', user:{...member, provider:'email'} } })).effects,
    ['handle','logout','/nl/login?google=unavailable'])
})

test('saves only a coarse two-minute diagnostic for a matching local attempt and consumes it once', async () => {
  const options = [
    [{hash:'#error=access_denied'}, 'G1'],
    [{settingsThrow:true}, 'G2'],
    [{userThrows:true}, 'G3'],
    [{hash:'',stored:attempt('ready'),oauthThrows:true}, 'G4'],
    [{callbackThrows:true}, 'G5'],
    [{result:{type:'confirmation',user:null}}, 'G6'],
    [{result:{type:'oauth',user:{...member,provider:'email'}}}, 'G7'],
    [{result:{type:'oauth',user:{...member,confirmedAt:undefined}}}, 'G8'],
    [{result:{type:'oauth',user:{...member,email:'fixture@example.test'}}}, 'G9'],
  ]
  for (const [input, expected] of options) {
    const result = await browser(input)
    assert.equal(result.effects.at(-1),'/nl/login?google=unavailable')
    const diagnostic = JSON.parse(result.diagnostic)
    assert.deepEqual(diagnostic, [expected,diagnostic[1]])
    assert.ok(Number.isSafeInteger(diagnostic[1]))
    assert.equal(result.readDiagnostic(),expected)
    assert.equal(result.readDiagnostic(),null)
  }
  for (const stored of [null, attempt('started', 1), JSON.stringify({...JSON.parse(attempt('started')),nonce:'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'})]) {
    const result = await browser({stored})
    assert.equal(result.diagnostic,null)
  }
})

test('discarded diagnostic records never display unknown code, surplus data, future timestamps or expired records', () => {
  const now = 1_000_000
  for (const raw of ['["G0",1000000]', '["G1",1000000,"surplus"]', '["G1",1000001]', '["G1",880000]', '{"error":"raw"}']) {
    let stored = raw
    const storage = {getItem: () => stored, removeItem: () => {stored = null}}
    assert.equal(google.takeGoogleDiagnostic(storage,now),null)
    assert.equal(stored,null)
  }
})

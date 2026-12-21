import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('dist bundle loads and exports the plugin contract', async () => {
  const mod = await import('../dist/index.js')
  assert.equal(mod.name, 'media-gen')
  assert.ok(Array.isArray(mod.inject))
  assert.ok(mod.inject.includes('tools'))
  assert.equal(typeof mod.apply, 'function')
  assert.equal(typeof mod.Config, 'function')
  assert.equal(typeof mod.TokensApiClient, 'function')
})

test('client bundle registers the published package name', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  const client = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.equal(pkg.name, '@tokensapi/dsh-media-gen')
  assert.match(client, /window\.__ModuleLoader__\.load\(\{\s*id: '@tokensapi\/dsh-media-gen'/)
})

test('package metadata covers supported TokensCowork runtimes without the obsolete client runtime peer', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  const supportedRange = '0.1.0-rc.8 || 0.1.3-alpha.1 || ^0.1.5-rc.2 || 0.2.1-rc.2 || 0.2.3-alpha.4 || 0.3.0-rc.3'
  const runtimePeers = [
    '@deepseek-ai/dsh-credentials',
    '@deepseek-ai/dsh-tools',
    '@deepseek-ai/dsh-client-locale',
    '@deepseek-ai/dsh-client-ui-conversation',
    '@deepseek-ai/dsh-client-ui-tool',
  ]

  assert.equal(pkg.version, '0.3.16')
  assert.ok(pkg.files.includes('docs/tokenscowork-0.5.25-0.7.13-compatibility.md'))
  assert.equal(pkg.dsh.engine, supportedRange)
  assert.equal(pkg.engines.dsh, supportedRange)
  assert.equal(pkg.peerDependencies['@deepseek-ai/cordis'], '>=4.0.1 <5 || 4.2.0-alpha.3')
  assert.equal(pkg.peerDependencies.react, '^18.2.0 || ^19.0.0')
  for (const name of runtimePeers) assert.equal(pkg.peerDependencies[name], supportedRange)
  assert.equal(pkg.peerDependencies['@deepseek-ai/dsh-client-runtime'], undefined)
  assert.ok(!pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-runtime'))
})

test('client bundle exposes per-image downloads through the safe host route', async () => {
  const client = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.match(client, /\/media-gen\/download\?url=/)
  assert.match(client, /'aria-label': mediaText\(t, 'card\.downloadImage'\)/)
  assert.match(client, /M12 3v11m0 0 4-4/)
  assert.match(client, /download: filename/)
  assert.match(client, /compactDownloadTimestamp/)
  assert.match(client, /imageTaskId/)
  assert.match(client, /tokensapi-image-\$\{index \+ 1\}-\$\{timestamp\}/)
})

test('client bundle owns only namespaced media option questions and initializes their defaults', async () => {
  const client = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.match(client, /MEDIA_QUESTION_ID_PREFIX = 'tokensapi_media__'/)
  assert.match(client, /MEDIA_LOCALE_NS = 'tokensapi\.media-gen'/)
  assert.match(client, /locale\.register\(MEDIA_LOCALE_NS, MEDIA_MESSAGES\)/)
  assert.match(client, /var inject = \['slots', 'sessions', 'locale', 'uiConversation'\]/)
  assert.match(client, /uiConversation\.events\.register\(mediaImageResultDefinition\(\)\)/)
  assert.match(client, /key: MEDIA_IMAGE_RESULT_NODE/)
  assert.match(client, /groupTree: 'turn'/)
  assert.match(client, /priority: -100/)
  assert.match(client, /isMediaOptionQuestionPending\(pendingInteraction\)/)
  assert.match(client, /questions\.map\(initialMediaQuestionDraft\)/)
  assert.match(client, /question\.initialSelected/)
  assert.match(client, /mediaQuestionMeta\(question\.id\)\?\.defaultIndex/)
  assert.match(client, /event\.key !== ' ' && event\.key !== 'Enter'/)
  assert.match(client, /'aria-pressed': selected/)
  assert.match(client, /typeof pending\.cancel === 'function'/)
  assert.match(client, /typeof pending\.dismiss === 'function'/)
  assert.match(client, /var defaultDraft = initialMediaQuestionDraft\(question\)/)
  assert.match(client, /\? \{ \.\.\.defaultDraft, skipped: false \}/)
  assert.match(client, /使用默认值并跳过当前选择/)
})

test('wizard recommendation labels use plain Chinese text instead of the UI badge trigger', async () => {
  const host = await readFile(new URL('../dist/index.js', import.meta.url), 'utf8')
  assert.doesNotMatch(host, /\(Recommended\)/)
  assert.match(host, /\\uFF08\\u63A8\\u8350\\uFF09/)
})

test('default image upload configuration uses the API-key assets endpoint', async () => {
  const source = await readFile(new URL('../src/host/index.ts', import.meta.url), 'utf8')
  assert.match(source, /imageUploadURL: Schema\.string\(\)\.default\('https:\/\/tokensapi\.ai\/v1\/assets\/images'\)/)
  assert.match(source, /uploadAuthMode: Schema\.union\(\['account', 'api_key'\]\)\.default\('api_key'\)/)
})

import assert from 'node:assert/strict'
import { closeSync, existsSync, openSync, readFileSync, readSync } from 'node:fs'
import path from 'node:path'
import { build } from 'esbuild'

// Also accept a staged DSH checkout when testing a runtime that is not yet packaged.
export async function coworkSourceFixtures(root) {
  const client = path.resolve(root, 'packages/client')
  async function bundle(contents) {
    const result = await build({
      stdin: { contents, resolveDir: path.join(client, 'ui-user-questions') },
      nodePaths: [path.resolve(root, 'node_modules/.pnpm/node_modules')],
      loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl' },
      alias: { '@deepseek-ai/dsh-client-ui-primitives/client': path.join(client, 'ui-primitives/src/client/index.ts') },
      outdir: 'out', bundle: true, format: 'esm', write: false,
      define: { 'process.env.NODE_ENV': '"production"' },
    })
    return result.outputFiles.find(file => file.path.endsWith('.js')).text
  }
  const runtime = await bundle(`
    import * as react from 'react'
    import * as jsx from 'react/jsx-runtime'
    import * as dom from 'react-dom/client'
    import * as cordis from '@deepseek-ai/cordis'
    import * as native from './src/client/index.ts'
    import { PendingQuestion } from './src/client/contract/slots.ts'
    window.__NativePendingQuestion = PendingQuestion
    window.__definitions['@deepseek-ai/dsh-client-ui-user-questions'] = { factory: () => native }
    window.__testModules = { react, 'react/jsx-runtime': jsx, 'react-dom/client': dom, '@deepseek-ai/cordis': cordis }
  `)
  const slotCoreSource = await bundle("export { SlotCore } from '../ui-slots/src/client/index.ts'")
  return { frontend: new Map([['/runtime.js', runtime]]), slotCoreSource }
}

// Read desktop assets without extracting or launching the app.
function openRuntime(input) {
  const root = input.endsWith('.app') ? path.join(input, 'Contents/Resources') : input
  const archive = path.join(root, 'app.asar')
  if (!existsSync(archive)) {
    const dir = existsSync(path.join(root, 'app/package.json')) ? path.join(root, 'app') : root
    return { packed: false, read: file => readFileSync(path.join(dir, file), 'utf8'), close() {} }
  }
  const fd = openSync(archive, 'r')
  try {
    function bytes(offset, size) {
      const data = Buffer.alloc(size)
      assert.equal(readSync(fd, data, 0, size, offset), size, 'Incomplete app.asar entry')
      return data
    }
    const prefix = bytes(0, 16)
    const dataOffset = 8 + prefix.readUInt32LE(4)
    const header = JSON.parse(bytes(16, prefix.readUInt32LE(12)))
    return { packed: true, close: () => closeSync(fd), read(file) {
      const entry = file.split('/').reduce((parent, name) => parent?.files?.[name], header)
      assert.ok(entry?.offset !== undefined && !entry.unpacked, 'Missing packed asset: ' + file)
      return bytes(dataOffset + Number(entry.offset), entry.size).toString('utf8')
    } }
  } catch (error) {
    closeSync(fd)
    throw error
  }
}

function frontendEntry(readPackage) {
  const dir = 'dsh-web-frontend/dist/'
  const entry = /src="([^"]*assets\/index-[^"]+\.js)"/.exec(readPackage(dir + 'index.html'))?.[1]
  assert.ok(entry, 'Missing desktop frontend entry')
  const index = readPackage(dir + entry.replace(/^(?:\.\/|\/)/, ''))
  const boundary = /const [A-Za-z_$][\w$]*=globalThis\.dshDesktopBoot/.exec(index)
  assert.ok(boundary, 'Unknown desktop startup boundary')
  return { dir, index: index.slice(0, boundary.index) }
}

function classicFrontend(readPackage) {
  const { dir, index } = frontendEntry(readPackage)
  const vendor = /from"\.\/(vendor-[^"]+\.js)"/.exec(index)?.[1]
  const factory = /function ([A-Za-z_$][\w$]*)\(\)\{return\{react:/.exec(index)
  assert.ok(vendor && factory, 'Unknown classic frontend bootstrap')
  return new Map([
    ['/runtime.js', index + 'window.__testModules=' + factory[1] + '();'],
    ['/' + vendor, readPackage(dir + 'assets/' + vendor)],
  ])
}

function packedFrontend(readPackage) {
  const reactId = '@deepseek-ai/dsh-client-ui-react'
  const { index } = frontendEntry(readPackage)
  const factory = /function ([A-Za-z_$][\w$]*)\(\)\{return Object\.values\(\{"@deepseek-ai\/cordis":/.exec(index)
  assert.ok(factory, 'Missing packed frontend static providers')
  const files = ['client.rolldown-runtime.js', 'client.react.js', 'client.react-jsx-runtime.js', 'client.react-dom.js', 'client.react-dom-client.js', 'client.js']
  const sources = files.map(file => readPackage('dsh-client-ui-react/lib/' + file))
  return new Map([['/runtime.js', [
    index,
    ';(() => {',
    'const target = window.__ModuleLoader__;',
    'const registrations = new Map();',
    'const cache = new Map();',
    'const modules = window.__testModules = Object.fromEntries(' + factory[1] + '().map(entry => [entry.id, entry.factory()]));',
    "const packageKey = (id, chunk) => id + ':' + (chunk || 'client.js');",
    'const load = (id, chunk) => {',
    '  const key = packageKey(id, chunk);',
    '  if (!cache.has(key)) {',
    '    const entry = registrations.get(key);',
    "    if (!entry) throw new Error('Missing desktop fixture module: ' + key);",
    '    cache.set(key, entry.factory(requireFrom(id)));',
    '  }',
    '  return cache.get(key);',
    '};',
    'const requireFrom = id => request => {',
    "  if (request.startsWith('./')) return load(id, request.slice(2));",
    "  if (!(request in modules)) throw new Error('Unexpected fixture external: ' + request);",
    '  return modules[request];',
    '};',
    'window.__ModuleLoader__ = {load(entry) { registrations.set(packageKey(entry.id, entry.chunk), entry); }};',
    ...sources,
    'window.__ModuleLoader__ = target;',
    'const react = registrations.get(packageKey(' + JSON.stringify(reactId) + '));',
    "for (const specifier of ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client']) {",
    '  modules[specifier] = react.provides[specifier](requireFrom(react.id));',
    '}',
    // Native buttons are not rendered: the test asserts our composer wins the slot.
    "modules['@deepseek-ai/dsh-client-ui-primitives/client'] = {};",
    '})();',
  ].join('\n')]])
}

export function coworkBrowserFixtures(input) {
  const runtime = openRuntime(input)
  const prefix = runtime.packed ? 'dsh/' : ''
  const readPackage = file => runtime.read(prefix + 'node_modules/@deepseek-ai/' + file)
  try {
    const desktop = JSON.parse(runtime.read('package.json')).version
    const dsh = JSON.parse(readPackage('dsh-app-boot/package.json')).version
    const cordis = JSON.parse(readPackage('cordis/package.json')).version
    const source = readPackage('dsh-client-ui-user-questions/lib/client.js')
    const nativeQuestionSource = source.replace(/exports\.apply\s*=\s*apply;/,
      'window.__NativePendingQuestion = PendingQuestion; exports.apply = apply;')
    assert.notEqual(nativeQuestionSource, source, 'Missing native PendingQuestion capture')
    return {
      desktop, dsh, cordis,
      frontend: runtime.packed ? packedFrontend(readPackage) : classicFrontend(readPackage),
      nativeQuestionSource,
      slotCoreSource: readPackage('dsh-client-ui-slots/lib/' + (runtime.packed ? 'client.js' : 'index.js')),
    }
  } finally {
    runtime.close()
  }
}

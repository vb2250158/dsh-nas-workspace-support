import assert from 'node:assert/strict'
import test from 'node:test'

const clientBundleUrl = new URL('../lib/client.js', import.meta.url).href
const settings = {
  mappings: [{ uncRoot: '\\\\server\\projects', virtualRoot: 'X:\\projects' }],
  openPluginsRoot: 'D:\\private\\dsh-plugins',
}

async function loadClientBundle() {
  let loaded
  const previousWindow = globalThis.window
  globalThis.window = { __ModuleLoader__: { load: value => { loaded = value } } }
  try {
    await import(`${clientBundleUrl}?test=${Date.now()}-${Math.random()}`)
    assert.equal(loaded?.id, 'dsh-nas-workspace-support')
    return loaded.factory(module => {
      throw new Error(`Unexpected client module: ${module}`)
    })
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
}

function clientContext(value = settings) {
  const effects = []
  const opened = []
  const sections = []
  const original = async input => { opened.push(input.path) }
  const configForms = {
    get() {
      return { getSnapshot: () => ({ value }), subscribe: () => () => {}, set: async () => {} }
    },
  }
  const ctx = {
    effect(callback) { const dispose = callback(); effects.push(dispose); return dispose },
    workspaces: { create: original },
    configForms,
    locale: { register() { return () => {} }, bind() { return key => key } },
    slots: { inject(_name, mount) { return mount() }, register(config) { sections.push(config); return () => {} } },
  }
  return { ctx, effects, opened, original, sections }
}

test('NAS browser module maps the current computer settings before opening', async () => {
  const client = await loadClientBundle()
  const state = clientContext()
  client.apply(state.ctx)
  await state.ctx.workspaces.create({ path: '\\\\server\\projects\\plugins\\catalog.json' })
  await state.ctx.workspaces.create({ path: 'D:\\private\\dsh-plugins\\README.md' })
  assert.deepEqual(client.inject, ['configForms', 'workspaces', 'slots', 'locale'])
  assert.equal(state.sections[0].name, 'settings.section')
  assert.equal(state.sections[0].id, 'nas-workspace-support')
  assert.equal(state.sections[1].name, 'plugins.bundle.config')
  assert.equal(state.sections[1].key, 'dsh-nas-workspace-support')
  assert.equal(state.sections[1].inject().nasForm, state.sections[0].inject().nasForm)
  assert.equal(typeof state.sections[0].inject().nasForm.getSnapshot, 'function')
  assert.deepEqual(state.opened, ['X:\\projects\\plugins\\catalog.json', 'D:\\private\\dsh-plugins\\README.md'])
})

test('NAS browser module keeps paths unchanged without a mapping and restores the original opener', async () => {
  const client = await loadClientBundle()
  const state = clientContext({ mappings: [], openPluginsRoot: '' })
  client.apply(state.ctx)
  await state.ctx.workspaces.create({ path: '\\\\server\\projects\\plugins\\catalog.json' })
  state.effects[0]()
  assert.deepEqual(state.opened, ['\\\\server\\projects\\plugins\\catalog.json'])
  assert.equal(state.ctx.workspaces.create, state.original)
})

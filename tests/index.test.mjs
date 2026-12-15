import assert from 'node:assert/strict'
import test from 'node:test'
import {
  apply, Config,
  NAS_WORKSPACE_SETTINGS_NAMESPACE,
  nasWorkspacePrompt,
  resolveNasSettings,
  toVirtualNasPath,
} from '../lib/index.js'
import { provisionVirtualWorkspaceDocument } from '../scripts/migrate-nas-workspace.mjs'

const settings = {
  mappings: [
    { uncRoot: '\\\\server\\projects', virtualRoot: 'X:\\projects' },
    { uncRoot: '\\\\server\\projects\\archive', virtualRoot: 'Y:\\archive' },
  ],
  openPluginsRoot: 'D:\\open-source\\dsh-plugins',
}

test('maps only configured UNC roots and prefers the most-specific mapping', () => {
  assert.equal(toVirtualNasPath('\\\\server\\projects\\notes\\todo.md', settings), 'X:\\projects\\notes\\todo.md')
  assert.equal(toVirtualNasPath('\\\\server\\projects\\archive\\2026.md', settings), 'Y:\\archive\\2026.md')
  assert.equal(toVirtualNasPath('\\\\server\\other\\todo.md', settings), '\\\\server\\other\\todo.md')
  assert.equal(toVirtualNasPath('D:\\open-source\\dsh-plugins\\README.md', settings), 'D:\\open-source\\dsh-plugins\\README.md')
})

test('accepts an unconfigured computer and rejects invalid mappings', () => {
  assert.deepEqual(resolveNasSettings(), { mappings: [], openPluginsRoot: '' })
  assert.throws(() => resolveNasSettings({ mappings: [{ uncRoot: '', virtualRoot: 'X:\\projects' }] }), /uncRoot/)
  assert.throws(() => resolveNasSettings({ mappings: [{ uncRoot: '\\\\server\\projects', virtualRoot: '\\\\server\\projects' }] }), /must differ/)
  assert.throws(() => resolveNasSettings({ mappings: [settings.mappings[0], settings.mappings[0]] }), /duplicates/)
})

test('states configured paths and the no-hardcoding rule in the prompt', () => {
  const prompt = nasWorkspacePrompt(settings)
  assert.match(prompt, /\\\\server\\projects/)
  assert.match(prompt, /D:\\open-source\\dsh-plugins/)
  assert.match(prompt, /Do not hardcode paths/)
  assert.match(nasWorkspacePrompt(), /No NAS path mappings are configured/)
})

test('allows user-named local-drive paths without a mapping while keeping UNC paths untouched', () => {
  const prompt = nasWorkspacePrompt({ mappings: [], openPluginsRoot: '' })
  assert.match(prompt, /paths the user names on this computer's local drives are used exactly as given/)
  assert.match(prompt, /reading, merging, or migrating between local drives/)
  assert.match(prompt, /Leave every UNC or NAS path unchanged/)
  assert.match(prompt, /do not infer a mapping/)
  assert.match(prompt, /do not guess a drive letter/)
  assert.match(prompt, /ask the user to configure the NAS Support settings page only when such a path must be reached through a mapped drive/)
  assert.match(prompt, /Keep paths outside configured mappings unchanged/)
  assert.match(prompt, /Existing session history remains immutable/)
  assert.doesNotMatch(prompt, /Leave paths unchanged and ask the user to configure the NAS Support settings page before assuming a mapping/)
  // With no mapping configured, a local path and an unknown UNC path both pass through unmodified.
  assert.equal(toVirtualNasPath('E:\\DigitalLife\\大肥鱼小视频', {}), 'E:\\DigitalLife\\大肥鱼小视频')
  assert.equal(toVirtualNasPath('G:\\DigitalLife\\大肥鱼小视频', {}), 'G:\\DigitalLife\\大肥鱼小视频')
  assert.equal(toVirtualNasPath('\\\\unknown-host\\share\\file.md', {}), '\\\\unknown-host\\share\\file.md')
})

test('registers computer-local settings and a dynamic public prompt section', () => {
  const sections = []
  const registrations = []
  const scope = {
    systemPrompt: { section(section) { sections.push(section); return () => {} } },
    effect: fn => fn(),
    settings: { configure(presentation) { registrations.push(presentation); return () => {} } },
  }
  const ctx = { inject(_services, callback) { callback(scope) } }
  apply(ctx, Config(settings))
  assert.deepEqual(registrations[0], { auto: true })
  assert.equal(sections[0].name, 'private:nas-workspace-support')
  assert.match(sections[0].text(), /X:\\projects/)
})

test('keeps UNC sessions grouped while adding an empty mapped-drive workspace', () => {
  const registry = {
    global: { workspaceIds: ['nas', 'source'] },
    tables: {
      workspaces: {
        nas: { path: settings.mappings[0].uncRoot, title: 'Projects', sessionIds: ['session-1'] },
        source: { path: 'D:\\source\\dsh', title: 'dsh', sessionIds: ['session-2'] },
      },
    },
  }
  const result = provisionVirtualWorkspaceDocument(registry, settings.mappings[0].uncRoot, settings.mappings[0].virtualRoot, { workspaceId: 'nas-x', now: '2026-08-22T00:00:00.000Z' })
  assert.equal(result.historicalWorkspaceId, 'nas')
  assert.equal(result.virtualWorkspaceId, 'nas-x')
  assert.equal(result.document.tables.workspaces.nas.path, settings.mappings[0].uncRoot)
  assert.deepEqual(result.document.tables.workspaces.nas.sessionIds, ['session-1'])
  assert.equal(result.document.tables.workspaces['nas-x'].path, settings.mappings[0].virtualRoot)
  assert.equal(result.document.tables.workspaces['nas-x'].title, 'Projects (X:)')
})

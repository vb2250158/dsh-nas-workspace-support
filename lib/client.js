window.__ModuleLoader__.load({
  id: 'dsh-nas-workspace-support',
  factory: require => {
    const SETTINGS_NAMESPACE = 'nas-workspace-support'

    function requiredPath(value, field) {
      const path = String(value ?? '').trim()
      if (path === '') throw new Error(`${field} must be a non-empty path.`)
      return path.replaceAll('/', '\\').replace(/\\+$/, '')
    }

    function resolveSettings(value = {}) {
      const mappings = Array.isArray(value.mappings) ? value.mappings : []
      const seen = new Set()
      return {
        mappings: mappings.map((mapping, index) => {
          const uncRoot = requiredPath(mapping?.uncRoot, `mappings[${index}].uncRoot`)
          const virtualRoot = requiredPath(mapping?.virtualRoot, `mappings[${index}].virtualRoot`)
          if (uncRoot.toLowerCase() === virtualRoot.toLowerCase()) throw new Error(`mappings[${index}] source and target must differ.`)
          if (seen.has(uncRoot.toLowerCase())) throw new Error(`mappings[${index}].uncRoot duplicates another mapping.`)
          seen.add(uncRoot.toLowerCase())
          return { uncRoot, virtualRoot }
        }).sort((left, right) => right.uncRoot.length - left.uncRoot.length),
      }
    }

    function toVirtualNasPath(path, value = {}) {
      const original = String(path)
      const normalized = original.replaceAll('/', '\\')
      const candidate = normalized.toLowerCase()
      for (const mapping of resolveSettings(value).mappings) {
        const source = mapping.uncRoot.toLowerCase()
        if (candidate === source) return mapping.virtualRoot
        if (candidate.startsWith(`${source}\\`)) return `${mapping.virtualRoot}${normalized.slice(mapping.uncRoot.length)}`
      }
      return original
    }

    function replaceOpenPath(workspaces, configForms) {
      const original = workspaces.create
      const wrapped = input => original.call(workspaces, { ...input, path: toVirtualNasPath(input.path, configForms.getSnapshot().value) })
      workspaces.create = wrapped
      return () => {
        if (workspaces.create === wrapped) workspaces.create = original
      }
    }

    const labels = {
      en: {
        title: 'NAS workspaces', mappings: 'Path mappings', source: 'UNC source path',
        target: 'Mapped local path', plugins: 'Local plugin checkout root',
        add: 'Add mapping', remove: 'Remove mapping', save: 'Save settings',
        reload: 'Use current settings', loading: 'Loading NAS settings…',
        unavailable: 'NAS settings are unavailable.',
        invalid: 'Enter both paths in each mapping. Source paths must be unique and differ from their targets.',
        failed: 'Settings could not be saved. Use the current settings before trying again.',
        saved: 'NAS settings saved.',
      },
      zh: {
        title: 'NAS 工作区', mappings: '路径映射', source: 'UNC 源路径',
        target: '映射后的本机路径', plugins: '本机插件源码根目录',
        add: '添加映射', remove: '移除映射', save: '保存设置',
        reload: '读取当前设置', loading: '正在读取 NAS 设置…',
        unavailable: 'NAS 设置不可用。',
        invalid: '请填写每条映射的两个路径。源路径不可重复，也不可与目标路径相同。',
        failed: '设置未能保存。请读取当前设置后重试。',
        saved: 'NAS 设置已保存。',
      },
    }
    const fieldStyle = { display: 'grid', gap: 6, minWidth: 0 }
    const actionsStyle = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }

    function savedDraft(view) {
      return {
        revision: view.revision,
        openPluginsRoot: view.value.openPluginsRoot,
        mappings: view.value.mappings.map((mapping, id) => ({ id, ...mapping })),
        nextId: view.value.mappings.length,
      }
    }

    function NasSettings({ nasForm: form, t }) {
      const { createElement: h, useCallback, useState, useSyncExternalStore } = require('react')
      const { Button, Input } = require('@deepseek-ai/dsh-client-ui-primitives')
      const subscribe = useCallback(listener => form.subscribe(listener), [form])
      const getSnapshot = useCallback(() => form.getSnapshot(), [form])
      const view = useSyncExternalStore(subscribe, getSnapshot)
      const [draft, setDraft] = useState(null)
      const [saving, setSaving] = useState(false)
      const [feedback, setFeedback] = useState('')
      if (view.value === undefined) {
        return h('p', { role: 'status' }, t(view.status === 'loading' ? 'loading' : 'unavailable'))
      }
      const current = draft ?? savedDraft(view)
      const disabled = saving || !view.writable
      const applyEdit = edit => {
        setFeedback('')
        setDraft(value => edit(value ?? savedDraft(view)))
      }
      const changeMapping = (id, field, value) => applyEdit(previous => ({
        ...previous, editMappings: true,
        mappings: previous.mappings.map(row => row.id === id ? { ...row, [field]: value } : row),
      }))
      const removeMapping = id => applyEdit(previous => ({
        ...previous, editMappings: true, mappings: previous.mappings.filter(row => row.id !== id),
      }))
      const addMapping = () => applyEdit(previous => ({
        ...previous, editMappings: true,
        nextId: previous.nextId + 1,
        mappings: [...previous.mappings, { id: previous.nextId, uncRoot: '', virtualRoot: '' }],
      }))
      const save = async event => {
        event.preventDefault()
        if (draft === null || disabled) return
        const ops = []
        if (draft.editMappings) {
          const mappings = draft.mappings.map(({ uncRoot, virtualRoot }) => ({ uncRoot, virtualRoot }))
          try {
            resolveSettings({ mappings })
          } catch (error) {
            setFeedback('invalid')
            return
          }
          ops.push({ op: 'set', path: ['mappings'], value: mappings })
        }
        if (draft.editRoot) {
          ops.push({ op: 'set', path: ['openPluginsRoot'], value: draft.openPluginsRoot })
        }
        setSaving(true)
        try {
          const changed = await form.mutate(ops, draft.revision)
          setFeedback(changed ? 'saved' : 'failed')
          if (changed) setDraft(null)
        } catch (error) {
          setFeedback('failed')
        } finally {
          setSaving(false)
        }
      }
      const field = (label, value, onChange, required) => h('label', { style: fieldStyle },
        h('span', null, t(label)),
        h(Input, { value, onChange: event => onChange(event.target.value), disabled, required, autoComplete: 'off' }),
      )

      return h('form', { 'data-nas-settings': '', onSubmit: save, style: { display: 'grid', gap: 12 } },
        field('plugins', current.openPluginsRoot, value => applyEdit(previous => ({
          ...previous, editRoot: true, openPluginsRoot: value,
        })), false),
        h('fieldset', { style: { display: 'grid', gap: 8, minWidth: 0, padding: 0, margin: 0, border: 0 } },
          h('legend', null, t('mappings')),
          current.mappings.map(row => h('div', {
            key: row.id,
            style: { display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))' },
          },
            field('source', row.uncRoot, value => changeMapping(row.id, 'uncRoot', value), true),
            field('target', row.virtualRoot, value => changeMapping(row.id, 'virtualRoot', value), true),
            h('div', { style: { alignSelf: 'end' } }, h(Button, { onClick: () => removeMapping(row.id), disabled }, t('remove'))),
          )),
          h('div', null, h(Button, { variant: 'outline', onClick: addMapping, disabled }, t('add'))),
        ),
        h('div', { style: actionsStyle },
          h(Button, { type: 'submit', variant: 'primary', disabled: disabled || draft === null }, t('save')),
          feedback === 'failed' ? h(Button, { disabled, onClick: () => {
            setDraft(null)
            setFeedback('')
          } }, t('reload')) : null,
          feedback === '' ? null : h('span', { role: 'status' }, t(feedback)),
        ),
      )
    }

    return {
      inject: ['configForms', 'workspaces', 'slots', 'locale'],
      apply(ctx) {
        const scope = ctx.configForms.get(SETTINGS_NAMESPACE)
        ctx.effect(() => replaceOpenPath(ctx.workspaces, scope), 'nas-workspace-support: configurable virtual-drive path opener')
        ctx.effect(() => ctx.locale.register(SETTINGS_NAMESPACE, labels), 'nas-workspace-support: settings copy')
        const t = ctx.locale.bind(SETTINGS_NAMESPACE)
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: SETTINGS_NAMESPACE,
          order: 93,
          label: () => t('title'),
          locale: SETTINGS_NAMESPACE,
          inject: () => ({ nasForm: scope, t }),
        }, NasSettings))
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: 'dsh-nas-workspace-support',
          label: () => t('title'),
          locale: SETTINGS_NAMESPACE,
          inject: () => ({ nasForm: scope, t }),
        }, NasSettings))
      },
      toVirtualNasPath,
    }
  },
})

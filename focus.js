// Install before the page registers global "type to focus" shortcuts.
// Only a focused editor registered in a closed extension root owns these events.
// Never cancel the default typing, clipboard, undo, or IME actions here.
const cwEditorGuard = (() => {
  const fields = new WeakMap()
  const drops = ['dragenter','dragover','dragleave','drop']
  for (const kind of drops) {
    window.addEventListener(kind, event => register.onDrop?.(event), true)
  }
  function protect(event) {
    if (event.type === 'keydown' && event.key === 'Escape') register.cancelDrop?.()
    const owner = fields.get(event.target)
    if (!owner && event.type === 'paste') register.pagePaste?.(event)
    if (!owner || owner.field !== owner.root.activeElement ||
        !owner.field.isConnected || !owner.field.getClientRects().length) return
    event.stopImmediatePropagation()
    if (event.type === 'keydown') owner.onKey(event)
    if (event.type === 'paste') owner.onPaste?.(event)
  }
  for (const name of ['keydown','keypress','keyup','beforeinput','paste','cut','copy',
                      'compositionstart','compositionupdate','compositionend']) {
    window.addEventListener(name, protect, true)
  }
  function register(root, field, onKey, onPaste) {
    const host = root.host
    field.addEventListener('focus', () => fields.set(host, {root,field,onKey,onPaste}))
    field.addEventListener('blur', () => {
      if (fields.get(host)?.field === field) fields.delete(host)
    })
  }
  return register
})()

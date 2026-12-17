export type Child = Node | string
export function el(tag: string, cls = '', ...children: Child[]) {
  const node = document.createElement(tag)
  node.className = cls
  node.append(...children)
  return node
}
export const row = (...c: Child[]) => el('div', 'row', ...c)
export const bar = (...c: Child[]) => el('div', 'bar', ...c)
export const panel = (...c: Child[]) => el('section', 'panel stack', ...c)
export const stack = (...c: Child[]) => el('div', 'stack', ...c)
export const title = (s: string) => el('h2', '', s)
export const hint = (s: string) => el('p', 'muted', s)
export const pill = (s: string, warn = false) => el('span', warn ? 'pill warn' : 'pill', s)
export function notify(error: unknown) {
  const d = document.querySelector('dialog')!
  document.querySelector('.toast')?.remove()
  const toast = el('div', 'toast', String(error))
  toast.setAttribute('role', 'status')
  ;(d.open ? d : document.body).append(toast)
  setTimeout(() => toast.remove(), 5500)
}
export function btn(text: string, fn: () => unknown, cls = '') {
  const b = document.createElement('button')
  b.textContent = text
  b.className = cls
  b.type = 'button'
  b.onclick = async () => {
    b.disabled = true
    try {
      await fn()
    } catch (e) {
      notify(e)
    } finally {
      b.disabled = false
    }
  }
  return b
}
export function select(options: string[][], value: string, change?: (value: string) => void) {
  const s = document.createElement('select')
  for (const [v, t] of options) s.add(new Option(t, v))
  s.value = value
  s.onchange = () => change?.(s.value)
  return s
}
export type Field = [string, string?, (number | string[][])?]
export function form(
  name: string,
  fields: Record<string, Field>,
  done: (data: Record<string, string>) => unknown,
  submit = '应用到草稿'
) {
  const d = document.querySelector('dialog')!
  const inputs: Record<string, HTMLTextAreaElement | HTMLInputElement | HTMLSelectElement> = {}
  const content = stack(title(name))
  for (const [key, [label, value = '', mode]] of Object.entries(fields)) {
    const input = Array.isArray(mode)
      ? select(mode, value)
      : document.createElement(mode ? 'textarea' : 'input')
    if (input instanceof HTMLTextAreaElement) input.rows = Number(mode)
    input.value = value
    inputs[key] = input
    content.append(el('label', '', label, input))
  }
  content.append(
    bar(
      btn('取消', () => d.close()),
      btn(
        submit,
        async () => {
          const data = Object.fromEntries(Object.entries(inputs).map(([k, i]) => [k, i.value]))
          await done(data)
          d.close()
        },
        'primary'
      )
    )
  )
  d.replaceChildren(content)
  d.showModal()
}
export function details(label: string, value: unknown) {
  return el('details', '', el('summary', '', label), el('pre', '', JSON.stringify(value, null, 2)))
}

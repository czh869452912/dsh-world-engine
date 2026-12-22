export const symbols = { character: '●', faction: '◆', object: '■', location: '▲', lore: '✦', thread: '≋' }
export const tones = {
  character: 'mark',
  faction: 'org',
  object: 'gold',
  location: 'blue',
  lore: 'rose',
  thread: 'accent'
}
export const short = (text, n = 6) =>
  Array.from(text).length > n
    ? Array.from(text)
        .slice(0, n - 1)
        .join('') + '…'
    : text
export const activate = (fn) => ({
  role: 'button',
  tabIndex: 0,
  onClick: fn,
  onKeyDown: (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fn(e)
    }
  }
})

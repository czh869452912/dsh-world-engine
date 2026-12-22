import React, { useSyncExternalStore } from 'react'

const key = 'dsh-world-engine:appearance'
function preferred() {
  try {
    const mode = localStorage.getItem(key)
    if (mode === 'night' || mode === 'paper') return mode
  } catch {
    /* Embedded storage may be unavailable. */
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'paper'
}

// A long conversation can mount many review cards. Share the three browser
// listeners across them, the composer, both panels and their dialogs.
const listeners = new Set()
let current
let system
function refreshAppearance(event) {
  if (event.type === 'storage' && event.key && event.key !== key) return
  current = event.type === key ? event.detail : preferred()
  for (const notify of listeners) notify()
}
function subscribe(notify) {
  if (!listeners.size) {
    current = preferred()
    system = matchMedia('(prefers-color-scheme: dark)')
    system.addEventListener('change', refreshAppearance)
    window.addEventListener(key, refreshAppearance)
    window.addEventListener('storage', refreshAppearance)
  }
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
    if (!listeners.size) {
      system.removeEventListener('change', refreshAppearance)
      window.removeEventListener(key, refreshAppearance)
      window.removeEventListener('storage', refreshAppearance)
      system = current = undefined
    }
  }
}
const snapshot = () => current ?? preferred()
export function useAppearance() {
  return useSyncExternalStore(subscribe, snapshot)
}

// An abstract projected sphere. Build the stipple once, independently of the story.
function hemisphere() {
  let path = ''
  for (let y = -31; y <= 31; y++) {
    const lat = (y * Math.PI) / 64
    const n = Math.ceil(Math.cos(lat) * 94)
    for (let j = 0; j < n; j++) {
      const lon = (j / n - 0.5) * Math.PI
      const x = Math.sin(lon) * Math.cos(lat),
        z = Math.cos(lon) * Math.cos(lat)
      const value =
        Math.sin(lon * 6 + Math.sin(lat * 5)) +
        Math.cos(9 * lat + x * 3) +
        0.55 * Math.sin(lon * 18 + lat * 15)
      if (value < -0.2 && j % 4) continue
      path += 'M' + (x * 58).toFixed(1) + ' ' + (58 * (Math.sin(lat) * 0.96 - z * 0.28)).toFixed(1) + 'h.1'
    }
  }
  return path
}
const dots = hemisphere()
function Orbit() {
  return (
    <svg className="dwOrbit" viewBox="-160 -55 320 110" aria-hidden="true" fill="none" stroke="currentColor">
      <g opacity=".42" strokeWidth=".7">
        <path d="M-156 0H156M0 -56V56" strokeDasharray="3 4" />
        <circle r="77" strokeDasharray="1 4" strokeWidth="4" />
        <circle r="69" />
        <circle r="58" />
        <path d="M-123 -26h10m-5 -5v10M85 28h10m-5 -5v10" />
      </g>
      <g transform="rotate(21)">
        <path d={dots} strokeWidth="1.12" strokeLinecap="round" />
        <g opacity=".46" strokeWidth=".6">
          <ellipse rx="58" ry="16" />
          <ellipse rx="27" ry="57" />
          <ellipse rx="46" ry="57" />
          <ellipse cy="-30" rx="49" ry="13" />
          <ellipse cy="30" rx="49" ry="13" />
        </g>
      </g>
      <g transform="rotate(-18)" stroke="var(--flare)">
        <ellipse rx="117" ry="20" strokeWidth="1.25" />
        <circle cx="-81" cy="14.4" r="3.5" fill="var(--flare)" />
        <circle cx="81" cy="-14.4" r="6" />
        <circle cx="81" cy="-14.4" r="2" fill="var(--flare)" />
      </g>
    </svg>
  )
}
export function Masthead({ children, title, detail, mode }) {
  const toggle = <ModeSwitch mode={mode} />
  return (
    <header className="dwHeading">
      <Orbit />
      <div className="dwIdentity">
        <div className="dwBrand">
          <svg width="23" height="16" viewBox="0 0 23 16" aria-hidden="true" fill="currentColor">
            <path d="M0 0h5l5 9 5-9h5L10 16ZM16 16l5-9 2 4-3 5Z" />
          </svg>
          WORLD ENGINE
        </div>
        <h2 title={title}>{title}</h2>
        {detail && <small>{detail}</small>}
      </div>
      <div className="dwHeadTools">
        {toggle}
        {children}
      </div>
    </header>
  )
}
export function ModeSwitch({ mode }) {
  const dark = mode === 'night'
  const label = dark ? '切换至浅色档案' : '切换至深色观测'
  function switchMode() {
    const next = dark ? 'paper' : 'night'
    try {
      localStorage.setItem(key, next)
    } catch {
      /* Session only. */
    }
    window.dispatchEvent(new CustomEvent(key, { detail: next }))
  }
  return (
    <button title={label} aria-label={label} onClick={switchMode}>
      <svg
        width="17"
        height="17"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="8" />
        <path fill="currentColor" d="M10 2a8 8 0 0 1 0 16Z" />
      </svg>
    </button>
  )
}

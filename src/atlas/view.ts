import { days, preview } from '../sample/harbor.js'

const app = document.querySelector<HTMLElement>('#app')!
let day = 3, author = true, closed = true, selected = 'letter'
let returned = false, away = false, informed = true
const toggle = (name: string, active: boolean, labels: [string,string]) =>
  '<div class="switch">' + labels.map((label,i) =>
    `<button data-${name}="${i}" aria-pressed="${active === !i}">${label}</button>`).join('') + '</div>'

function draw() {
  // Only renders bundled fixture text. Live manuscript content needs escaped DOM nodes.
  const { events, clues, result } = preview(day,closed,author,{returned,away,informed})
  const tracks = ['寻父','港务','密信'].filter(track => events.some(e => e.track === track))
  const colors = ['#23685d','#356490','#9a5c2a']
  const byId = (id:string) => events.find(e => e.id === id)!
  const active = byId(selected) ?? events.filter(e => e.track === '寻父').at(-1)!
  selected = active.id
  const jump = (id:string) => `<button class="jump" data-event="${id}">${byId(id).title} ↗</button>`
  const paths = events.flatMap(e => [...new Set([...e.causes,...e.informedBy])].map(id => {
    const a = byId(id)
    const x = (a.at - .5) * 150, y = tracks.indexOf(a.track)*70+35
    const u = (e.at - .5) * 150, v = tracks.indexOf(e.track)*70+35
    const bend = x === u ? 96 : (u-x)*.54
    const hot = [e.id,id].includes(active.id)
    return `<path d="M${x} ${y} C${x+bend} ${y} ${x===u?u+bend:u-bend} ${v} ${u} ${v}" stroke="${hot?'#aa692b':'#afc5bf'}" stroke-width="${hot?2:1.4}" ${y!==v?'stroke-dasharray="5 4"':''}/>`
  })).join('')
  const rows = tracks.map((track,i) =>
    `<div class="lane" style="--tone:${colors[i]}">${track}</div>` +
    days.map((_,j) => {
      const e = events.find(e => e.track===track && e.at === j+1)
      return `<div class="cell" style="--tone:${colors[i]}">${e ?
        `<button class="node" data-event="${e.id}" aria-pressed="${active===e}">${e.title}</button>`
        : '<small>·</small>'}</div>`
    }).join('')).join('')
  const links = events.flatMap(e => e.relation ? [e.relation] : [])
  const positions: Record<string, number[]> = { 沈澄:[215,52], 沈舟:[425,52], 罗岚:[57,134], 陆七:[583,134] }
  const edges = links.map(([a,b,label]) => {
    const [x,y] = positions[a], [u,v] = positions[b]
    const mx = (x+u)/2, my = (y+v)/2
    return `<path d="M${x} ${y}L${u} ${v}" stroke="#8ca7a3" stroke-width="2"/>
      <rect x="${mx-24}" y="${my-13}" width="48" height="26" rx="12" fill="#edf2ee"/>
      <text x="${mx}" y="${my+5}" fill="#36645b">${label}</text>`
  }).join('')
  const nodes = [...new Set(links.flatMap(([a,b])=>[a,b]))].map(person => {
    const [x,y]=positions[person]
    return `<circle cx="${x}" cy="${y}" r="32" fill="${person==='沈澄'?'#205952':'#f3eddf'}" stroke="#c5b99f"/>
      <text x="${x}" y="${y+5}" fill="${person==='沈澄'?'white':'#163f46'}" font-size="16">${person}</text>`
  }).join('')
  const clue = clues[0]
  app.innerHTML = `<nav>
    <div class="group"><small>故事分支</small>${toggle('closed',closed,['封港','放行'])}</div>
    <div class="group"><small>可见范围</small>${toggle('author',author,['作者全知','沈澄所知'])}</div>
    <div class="group"><button data-day="${day-1}" ${day===1?'disabled':''}>←</button>第 ${day} 天 · ${days[day-1]}<button data-day="${day+1}" ${day===4?'disabled':''}>→</button></div>
  </nav>
  ${author ? `<aside>
    <div class="group"><strong>条件试演</strong>
      <button data-change="return" aria-pressed="${returned}">归还快艇</button>
      <button data-change="late" aria-pressed="${!informed}">通告延迟</button>
      <button data-change="leave" aria-pressed="${away}">沈澄离塔</button>
    </div>
    <span>${result ?? '第三天起可查看行动后果。'}</span>
  </aside>` : ''}
  <div class="layout">
    <section><div class="between"><h2>世界线</h2><small>${tracks.length} 条故事线　·　${events.length} 个事件</small></div>
      <div class="scroll"><div class="board">
        <svg viewBox="0 0 600 ${tracks.length*70}" preserveAspectRatio="none" fill="none">${paths}</svg>
        <div></div>${days.map((label,i)=>`<button data-day="${i+1}" class="tick" aria-pressed="${day===i+1}">0${i+1}　${label}</button>`).join('')}${rows}
      </div></div>
      <p class="hint">选择日期回放故事，点击事件查看前因。虚线表示跨线影响。</p>
    </section>
    <article class="detail" aria-live="polite"><small>第 ${active.at} 天　/　${active.track}</small>
      <h2>${active.title}</h2><p class="prose">${active.detail}</p>
      <footer><small>前因</small>${active.causes.map(jump).join('') || '暂无可见前因'}
      ${active.informedBy.length ? '<small>获知</small>'+active.informedBy.map(jump).join('') : ''}</footer>
    </article>
    <section><div class="between"><h2>人物关系</h2><small>${author?'作者全知':'沈澄所知'}　·　第 ${day} 天</small></div>
      <svg class="network" viewBox="0 0 640 180" text-anchor="middle">${edges}${nodes}</svg></section>
    <article class="clue"><div class="between"><h2>伏笔追踪</h2><span class="tag">${clue.state}</span></div>
      <h3>${clue.title}</h3><p>${clue.state==='已回收'?'铜印与火漆完成了呼应。下一步可以追问父亲为何藏身。':clue.state==='可回收'?'铜印和火漆已经同时出现。下一场可以让沈澄比对缺口。':clue.state==='待跟进'?'已到预定回收窗口，证据不足。考虑安排新的线索，或延后揭晓。':'铜印已经出现，暂时保留它的来历。'}</p>
      <footer>${clue.anchors.map(jump).join('')}</footer>
    </article>
  </div><p class="hint">离线推演样例　/　切换分支仅改变预览，不写入书稿。</p>`
}

app.addEventListener('click', e => {
  const button = (e.target as Element).closest('button')
  if (!button) return
  const { event, day: date, closed: gate, author: scope } = button.dataset
  const scroll = app.querySelector('.scroll')!.scrollLeft
  if (date) day = Number(date)
  if (gate) closed = gate === '0'
  if (scope) author = scope === '0'
  if (button.dataset.change === 'return') returned = !returned
  if (button.dataset.change === 'late') informed = !informed
  if (button.dataset.change === 'leave') away = !away
  selected = event ?? ''
  draw()
  app.querySelector('.scroll')!.scrollLeft = scroll
  const key = Object.keys(button.dataset)[0]
  const value = button.dataset[key]
  app.querySelector<HTMLElement>(`[data-${key}="${value}"]:not(:disabled)`)?.focus({preventScroll:true})
})
draw()

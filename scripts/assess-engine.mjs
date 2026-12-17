// Characterization only. These are observations, not desired behaviors or passing tests.
import { simulate, project } from '../dist/engine/world.js'
import { harbor, hero } from '../dist/sample/baseline.js'

const inspect = (id, mutate, read, closed = true) => {
  const scenario = harbor(closed)
  const find = id => scenario.actions.find(a => a.id === id)
  mutate(scenario, find)
  console.log(id, JSON.stringify(read(scenario)))
}

inspect('A', s => s.conditions.push('open'), s =>
  simulate(s, 3).filter(e => ['sail', 'hide'].includes(e.id)).map(e => e.title))

inspect('B', (s, find) => {
  find('boat').requires = ['sail']
}, s => simulate(s, 4).filter(e => e.track === '密信').map(e => e.id), false)

inspect('C', (s, find) => {
  s.actions.push({ ...find('boat'), id: 'return', day: 2, phase: 1,
    title: '归还唯一快艇', requires: ['boat'] })
}, s => simulate(s, 3).filter(e => ['boat', 'return', 'sail'].includes(e.id)).map(e => e.title), false)

inspect('D', (s, find) => {
  find('letter').witnesses = ['陆七']
}, s => project(s, 4, hero).clues)

inspect('E', (s, find) => {
  find('light').detail = '她看见蓝布。与此同时，沈舟把密信交给了陆七。'
}, s => project(s, 2, hero).events.find(e => e.id === 'light')?.detail)

inspect('F', (s, find) => {
  find('match').detail = '沈澄把信收进抽屉，决定明天再看。'
}, s => project(s, 4, null).clues)

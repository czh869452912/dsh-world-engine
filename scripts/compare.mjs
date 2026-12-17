import { advance, compareRuns, snapshot } from '@czh869452912/dsh-world-engine/engine'
import { harbor } from '../dist/sample/harbor.js'
import { theatre } from '../dist/sample/theatre.js'

for (const scenario of [
  harbor(false),
  harbor(false, { returned: true }),
  harbor(true),
  harbor(true, { informed: false }),
  harbor(true, { away: true })
]) {
  const run = advance(scenario, 8)
  const choice = run.events.find((e) => e.choice === '送信')
  console.log(scenario.branch, choice.id, choice.status, '信件归属', snapshot(run).get('信件').value)
  for (const i of choice.issues)
    console.log('  受阻', i.key, '需要', i.expected, '实际', i.actual, '依据', i.source)
}
const misled = advance(theatre(true), 6)
const original = advance(theatre(false), 6)
console.log('剧团 · 去掉停演传闻后的变化')
console.table(compareRuns(misled, original).changes)

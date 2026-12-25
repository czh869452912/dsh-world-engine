import React from 'react'
const names = {
  setting: '设定',
  memory: '记忆',
  perception: '亲历',
  manuscript: '前文',
  scene: '本场',
  all: '全部'
}
export function Research({ info, title }) {
  return (
    <details className="dwResearch">
      <summary>
        {title ?? '独立视角取材'} · 设定 {info.settings} 项 ·{' '}
        {info.searches ? '查证 ' + info.searches + ' 次，命中 ' + info.hits + ' 次' : '未追加查证'}
      </summary>
      <p>
        任务附带{info.supplied.length ? '以下档案字段' : '的材料中没有档案字段'}，另有同卷前文节选{' '}
        {info.excerpts} 处。
      </p>
      {!!info.supplied.length && <div>{info.supplied.join('、')}</div>}
      <p>
        可查范围包括设定 {info.settings} 项、记忆 {info.memories} 条、早先亲历 {info.perceptions} 条、同卷前文{' '}
        {info.manuscript} 个片段{info.facts ? '、世界事实 ' + info.facts + ' 条' : ''}
        。查证统计包含翻页，命中仅表示查到材料。
      </p>
      {!!info.searches && info.byKind && (
        <div>
          查证命中 / 次数 ·{' '}
          {Object.entries(info.byKind)
            .map(([k, r]) => names[k] + ' ' + r.hits + '/' + r.searches)
            .join('、')}
        </div>
      )}
      {!info.settings && <p>此场未匹配获准设定。可在创作设置里检查该视角的随场参考与生效时刻。</p>}
    </details>
  )
}

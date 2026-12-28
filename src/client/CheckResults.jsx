import React from 'react'

const names = {
  coverage: '交付清单',
  'claim.evidence': '陈述依据',
  'source.quotes': '外部引文',
  'history.assert': '历史条件',
  'work.delivery': '作品交付'
}
const messages = {
  'missing-claim': '尚无这条陈述',
  'missing-citation': '未引此来源',
  'missing-quote': '未附引文',
  'invalid-locator': '行号无效',
  'version-mismatch': '原著版本不符',
  'quote-mismatch': '所引行中未找到原话',
  unverified: '未能执行检查',
  dormant: '条件未触发',
  unknown: '缺少依据',
  met: '与重放相符',
  pending: '尚未到时',
  violated: '与重放冲突'
}

function detail({ check, ok, verified, missing, expected, actual, issues, evidence, reason }) {
  if (check.kind === 'source.quotes') {
    if (verified == null) return reason
    const first = issues?.[0]
    const at = first?.field
      ? ' · ' + (first.field === 'supports' ? '支持' : '反证') + '第' + (first.index + 1) + '处'
      : ''
    return (
      check.source +
      ' · 逐字吻合 ' +
      verified +
      ' 处' +
      (!ok && first
        ? ' · 待核对 ' + missing + ' 处 · ' + first.id + at + ' · ' + (messages[first.state] ?? first.state)
        : '')
    )
  }
  if (check.kind === 'history.assert' && check.expected)
    return [check.expected.title, messages[actual] ?? reason, evidence].filter(Boolean).join(' · ')
  if ((check.kind === 'coverage' || check.kind === 'claim.evidence') && typeof actual === 'number')
    return actual + ' / ' + expected + (reason ? ' · ' + reason : '')
  return reason
}

export function CheckResults({ items, pending = false }) {
  if (!items?.length) return null
  const failed = items.filter((v) => !v.ok)
  return (
    <details className="dwDeliveryChecks" open={failed.length > 0}>
      <summary>
        {pending ? '当前复验' : '验收通过'} {items.length - failed.length} / {items.length}
      </summary>
      {[...failed, ...items.filter((v) => v.ok)].map((v, i) => {
        const label = v.gate
          ? '长期规则 · ' + v.gate.title
          : (names[v.check.kind] ?? v.check.work ?? v.check.id ?? v.check.key ?? v.check.kind)
        const description = detail(v)
        return (
          <details key={i}>
            <summary className={v.ok ? undefined : 'dwWarnings'}>
              {v.ok ? '通过' : '未通过'} · {label}{' '}
              {description ?? v.check.contains ?? String(v.check.equals ?? v.check.state ?? '')}
            </summary>
            <pre>{JSON.stringify(v, null, 2)}</pre>
          </details>
        )
      })}
      {pending && <small>打开提案时复验。采纳时会重新检查，外部引文仅核对指定版本中的文字和位置。</small>}
    </details>
  )
}

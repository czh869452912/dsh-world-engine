import React, { useState } from 'react'
import { manifestId, manifestPageSize } from '../project/manifest.ts'
import { reference } from './composer.js'

const names = {
  coverage: '交付清单',
  passage: '正文字句',
  'claim.evidence': '陈述依据',
  'source.quotes': '外部引文',
  'history.assert': '历史条件',
  'work.delivery': '作品交付'
}
const messages = {
  'missing-claim': '尚无这条陈述',
  'missing-citation': '未引此来源',
  'missing-quote': '未附引文',
  'missing-support-in-range': '缺少指定范围内的支持引文',
  'invalid-support-range': '要求的支持范围超出原著行数',
  'invalid-locator': '行号无效',
  'version-mismatch': '原著版本不符，请恢复登记版本或按新版本修订',
  'quote-mismatch': '所引行中未找到原话',
  unverified: '未能执行检查',
  dormant: '条件未触发',
  unknown: '缺少依据',
  met: '与重放相符',
  pending: '尚未到时',
  violated: '与重放冲突'
}

function detail({ check, ok, verified, missing, expected, actual, issues, evidence, reason }) {
  if (check.kind === 'passage')
    return [
      check.id ? '段落 ' + check.id : '主手稿单元 ' + check.unit,
      check.contains && '保留「' + check.contains + '」',
      check.excludes && '不出现「' + check.excludes + '」',
      reason
    ].filter(Boolean).join(' · ')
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
        ? ' · 待核对 ' + missing + ' 处 · ' + first.id + at + ' · ' +
          (messages[first.state] ?? first.state) + (first.supportIn ? ' ' + first.supportIn : '')
        : '')
    )
  }
  if (check.kind === 'history.assert' && check.expected)
    return [check.expected.title, messages[actual] ?? reason, evidence].filter(Boolean).join(' · ')
  if (check.kind === 'coverage' && check.count && typeof actual === 'number') {
    const left = expected - actual
    return '已交付 ' + actual + ' / ' + expected + (left ? ' · 缺 ' + left + ' 项' : '')
  }
  if ((check.kind === 'coverage' || check.kind === 'claim.evidence') && typeof actual === 'number')
    return actual + ' / ' + expected + (reason ? ' · ' + reason : '')
  return reason
}

function revealItem(node) {
  if (node) node.scrollIntoView({ block: 'nearest' })
}
function Manifest({ item, action, target }) {
  const [page, display] = useState(null)
  const [number, setNumber] = useState('')
  const [busy, wait] = useState(false)
  if (!item.read || !action || !(target?.task || target?.request)) return null
  const go = async (offset, requested) => {
    wait(true)
    try {
      const response = await action({ op: 'checkPage', ...target, check: item.read.check, offset })
      display(response ? { ...response, selected: requested } : false)
      setNumber('')
    } finally {
      wait(false)
    }
  }
  const check = page?.result?.check
  const values = check?.ids ?? check?.refs
  const position = Number(number)
  const canJump = !busy && Number.isInteger(position) && position >= 1 && position <= page?.total
  const jump = () => canJump && go(Math.floor((position - 1) / manifestPageSize) * manifestPageSize, position)
  const selected = page?.selected
  const result = page?.result
  const noneDelivered = result?.check.kind === 'coverage' && result.actual === 0
  const pageSummary = noneDelivered
    ? '本页 ' + values.length + ' 项均未交付'
    : result && (result.ok ? '本页通过' : '本页未通过') + ' · ' + (detail(result) ?? '请核对登记条件')
  return (
    <div className="dwManifest">
      <button disabled={busy} aria-expanded={!!page} onClick={() => (page ? display(null) : go(0))}>
        {busy ? '读取中…' : page ? '收起清单' : '查看清单 · ' + item.check.count + ' 项'}
      </button>
      {page === false && <small role="alert">无法读取清单，请重试。</small>}
      {values && (
        <>
          <small role="status">{pageSummary}</small>
          <ol key={page.offset} start={page.offset + 1}>
            {values.map((v, i) => {
              const id = manifestId(v)
              const issue = page.result.issues?.find((item) => item.id === id)
              const missing = Array.isArray(page.result.missing) && page.result.missing.includes(id)
              const active = selected === page.offset + i + 1
              return (
                <li key={i} aria-current={active ? 'true' : undefined} ref={active ? revealItem : undefined}>
                  {id}
                  {v.supportIn && ' · 支持引文 ' + v.supportIn}
                  {missing && !noneDelivered && ' · 未交付'}
                  {issue && ' · ' + (messages[issue.state] ?? '待核对')}
                </li>
              )
            })}
          </ol>
          <div className="dwFlex">
            <button disabled={!page.offset || busy} onClick={() => go(Math.max(0, page.offset - manifestPageSize))}>
              上一页
            </button>
            <small>
              {page.offset + 1}–{page.offset + values.length} / {page.total}
            </small>
            <button disabled={page.nextOffset == null || busy} onClick={() => go(page.nextOffset)}>
              下一页
            </button>
          </div>
          {page.total > 2 * manifestPageSize && (
            <div className="dwJump">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={page.total}
                aria-label="清单序号"
                value={number}
                placeholder="序号"
                onChange={(e) => setNumber(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    jump()
                  }
                }}
              />
              <button disabled={!canJump} onClick={jump}>
                跳至该项
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function CheckResults({ items, pending, validation, action, target, ask, inspect }) {
  const [error, fail] = useState('')
  const investigate = async (v) => {
    const check = (validation?.results ?? items).indexOf(v)
    const read =
      v.read ??
      (target.task ? { draft: target.task + '@' + target.step, check } : { request: target.request, check })
    try {
      fail('')
      await ask(
        reference(
          '核对未通过项',
          detail(v) || names[v.check.kind] || v.check.kind,
          { read, scope: 'read-only' },
          '将 read 原样传入 world_read，按 nextRead 翻页。仅查这项条件与原句，报告缺口和建议，不改稿或送审。单页通过不能代替整项验收。'
        )
      )
    } catch (e) {
      fail(String(e))
    }
  }
  const followUp = (v) => {
    const issue = v.issues?.[0]
    const id =
      (v.check.kind === 'source.quotes' || v.check.kind === 'claim.evidence') &&
      issue?.state !== 'missing-claim' &&
      (issue?.id ?? (v.check.ids?.[0] && manifestId(v.check.ids[0])))
    return (
      <div className="dwCheckFollow">
        {id && inspect && <button onClick={() => inspect(id)}>查看陈述与原句</button>}
        {ask && (target?.task || target?.request) && (
          <button onClick={() => investigate(v)}>交给 Agent 核对</button>
        )}
      </div>
    )
  }
  const [all, showAll] = useState(false)
  const [record, show] = useState(false)
  const failed = items.filter((v) => !v.ok)
  const receipt = validation?.receipt
  const missing = failed.find(
    (v) => v.check.kind === 'source.quotes' && v.issues?.[0]?.state === 'missing-claim'
  )
  const issue = missing?.issues[0]
  const common =
    issue &&
    failed.length === 2 &&
    missing.missing === 1 &&
    failed.some(
      (v) => v.check.kind === 'coverage' && v.missing?.length === 1 && v.missing[0] === 'claim:' + issue.id
    )
  return (
    <div className="dwDeliveryChecks">
      {common && (
        <div className="dwMissing">
          <strong>请补上陈述「{issue.id}」及对应引文</strong>
          <small>交付清单和外部引文都缺少这条陈述。请从 {missing.check.source} 核对原文。</small>
          {!all && followUp(missing)}
        </div>
      )}
      {!!failed.length && (failed.length < items.length || common) && (
        <button aria-pressed={!all} onClick={() => showAll(!all)}>
          {all ? '只看未通过' : '查看全部 ' + items.length + ' 项'}
        </button>
      )}
      {items.map((v, i) => {
        if (!all && failed.length && (common || v.ok)) return null
        const label = v.gate
          ? '长期规则 · ' + v.gate.title
          : (names[v.check.kind] ?? v.check.work ?? v.check.id ?? v.check.key ?? v.check.kind)
        const description = detail(v) ?? v.check.contains ?? String(v.check.equals ?? v.check.state ?? '')
        return (
          <div className="dwCheckLine" data-failed={!v.ok} key={i}>
            <b>{v.ok ? '通过' : '未通过'}</b>
            <div>
              {label}
              {description && ' · ' + description}
              {!v.ok && followUp(v)}
            </div>
            <Manifest item={v} {...{ action, target }} />
          </div>
        )
      })}
      {error && <small role="alert">{error}</small>}
      {pending && <small>打开时复验，采纳时再检查。外部引文仅核对指定版本中的文字和位置。</small>}
      {receipt && !failed.length && (
        <small>
          {validation.ok ? '程序校验通过。' : '其他程序校验未通过。'}
          {items.some((v) => v.check.kind === 'source.quotes') && '引文吻合只说明出处正确。'}
        </small>
      )}
      <button aria-expanded={record} onClick={() => show(!record)}>
        {record ? '收起核验记录' : '查看核验记录'}
      </button>
      {record && <pre tabIndex={0}>{JSON.stringify({ receipt, results: items }, null, 2)}</pre>}
    </div>
  )
}

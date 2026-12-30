import React, { useLayoutEffect, useRef, useState } from 'react'
import { Preview } from './ProjectFile.jsx'

export function Address({ value, change, busy, label = '私有 Git 仓库地址' }) {
  return (
    <label>
      {label}
      <input
        value={value}
        maxLength={2048}
        disabled={busy}
        autoComplete="off"
        spellCheck={false}
        placeholder="https://git.example.com/author/world.git"
        onChange={(e) => change(e.target.value)}
      />
      <small>请先在宿主机登录 Git。链接中不要填写密码或令牌。</small>
    </label>
  )
}

export function CopyLink({ value }) {
  const input = useRef(null)
  const [message, tell] = useState('')
  return (
    <>
      <label>
        订阅链接
        <input readOnly ref={input} value={value} onFocus={(e) => e.target.select()} />
      </label>
      <button
        onClick={async () => {
          input.current.select()
          try {
            await navigator.clipboard.writeText(value)
            tell('已复制')
          } catch {
            tell('链接已选中，请手动复制')
          }
        }}
      >
        复制订阅链接
      </button>{' '}
      <small>{message}</small>
    </>
  )
}

export function ProjectSync({ data, send, run, close }) {
  const dialog = useRef(null)
  const token = useRef()
  const [busy, wait] = useState(true)
  const [error, fail] = useState('')
  const [notice, tell] = useState('')
  const [address, change] = useState('')
  const [recent, list] = useState([])
  const [link, bind] = useState()
  const [result, show] = useState()
  const [title, rename] = useState('')
  const version = data?.directory ?? data?.head
  const label = data ? '同步工程' : '订阅工程'
  const call = (kind, args) => send({ op: 'sync', sync: { kind, ...(data && { book: data.book }), ...args } })
  const work = async (fn) => {
    wait(true)
    fail('')
    tell('')
    try {
      await fn()
    } catch (e) {
      fail(e.message)
    } finally {
      wait(false)
    }
  }
  const discard = () => {
    if (token.current)
      send({ op: 'projectFile', transfer: { kind: 'cancel', token: token.current } }).catch(() => {})
    token.current = undefined
    show()
  }
  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    work(async () => {
      if (data) bind((await call('status')).link)
      else list((await call('recent')).recent)
    })
    return () => {
      discard()
      el.close()
    }
  }, [])
  const preview = (url) =>
    work(async () => {
      change(url)
      const received = await call('subscribe', { url })
      token.current = received.token
      rename(received.title)
      show(received)
    })
  const confirm = () =>
    work(async () => {
      token.current = undefined
      if (!(await run({ op: 'projectImport', title: title.trim(), token: result.token }, fail))) show()
    })
  const publish = () =>
    work(async () => {
      const result = await call('publish', {
        url: link?.url ?? address.trim(),
        tip: link?.tip,
        request: version.request
      })
      bind(result)
      tell(
        result.unchanged
          ? '工程内容未变化，无需再次推送。'
          : '已推送完整工程。在另一台设备的新会话中点「订阅工程」，粘贴上方链接。'
      )
    })
  return (
    <dialog
      className="dwIndex dwProjectFile"
      ref={dialog}
      aria-label={label}
      onCancel={(e) => (busy ? e.preventDefault() : close())}
    >
      <div>
        <header>
          <strong>{label}</strong>
          <small>完整工程 · Git</small>
          <button disabled={busy} onClick={close}>
            关闭
          </button>
        </header>
        {data ? (
          <>
            <div className="dwPackageInfo">
              <strong>{data.shelfName ?? data.directory?.world ?? data.head.project.world}</strong>
              {Math.max(1, data.lines.length)} 条世界线 ·{' '}
              {link ? '上次同步 ' + link.tip.slice(0, 9) : '尚未关联仓库'}
            </div>
            <p>
              全部世界线、草稿、退稿和本地素材都将写入 Git
              历史。请只用自己的私有仓库，与协作仓库分开。插件无法核实仓库权限。
            </p>
            {link ? (
              <CopyLink value={link.url} />
            ) : (
              <>
                <p>先创建一个空的私有仓库。每个仓库的 dsh-world 分支存放一份完整工程。</p>
                <Address value={address} {...{ change, busy }} />
              </>
            )}
            <footer>
              {link && (
                <>
                  <button
                    disabled={busy}
                    onClick={() =>
                      work(async () => {
                        await call('disconnect', { tip: link.tip })
                        bind()
                        change('')
                        tell('已断开本机关联，仓库和本机工程均保留。')
                      })
                    }
                  >
                    断开关联
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      work(async () => {
                        const update = await call('check')
                        tell(
                          update.changed
                            ? '远端版本已变化。请在新会话中点「订阅工程」，从最近订阅打开新副本，原稿会保留。'
                            : '远端没有新版本。本机新改动需手动推送。'
                        )
                      })
                    }
                  >
                    检查更新
                  </button>
                </>
              )}
              <button className="primary" disabled={busy || (!link && !address.trim())} onClick={publish}>
                推送完整工程
              </button>
            </footer>
          </>
        ) : result ? (
          <>
            <Preview preview={result.preview} suggested={result.title} {...{ title, rename }} />
            <footer>
              <button disabled={busy} onClick={discard}>
                返回
              </button>
              <button disabled={busy || !title.trim()} className="primary" onClick={confirm}>
                订阅并打开副本
              </button>
            </footer>
          </>
        ) : (
          <>
            <p>仅订阅可信的私有仓库。预览后创建独立副本，已有工程和会话保持原样。</p>
            <Address value={address} label="工程订阅链接" {...{ change, busy }} />
            <footer>
              <button
                className="primary"
                disabled={busy || !address.trim()}
                onClick={() => preview(address.trim())}
              >
                预览远端工程
              </button>
            </footer>
            {!!recent.length && <h4>最近订阅</h4>}
            {recent.map((url) => (
              <button
                style={{ display: 'block', overflowWrap: 'anywhere', maxWidth: '100%' }}
                disabled={busy}
                key={url}
                onClick={() => preview(url)}
              >
                {url}
              </button>
            ))}
          </>
        )}
        {busy && <p role="status">正在处理工程，请稍候…</p>}
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  )
}

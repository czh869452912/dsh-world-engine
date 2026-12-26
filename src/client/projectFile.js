import { archiveChunk, archiveLimit } from '../project/archiveLimits.ts'

function encode(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = () => reject(Error('无法读取文件，请重新选择'))
    reader.readAsDataURL(blob)
  })
}

export function projectFilename(title, date = new Date()) {
  const base = Array.from(title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-'))
    .slice(0, 64)
    .join('')
    .trim()
  const stamp = date.toISOString().slice(0, 19).replace(/[T:]/g, '-')
  return (base || '世界') + '-' + stamp + '.dshworld'
}

// A dialog owns at most one ticket. Closing the panel or changing sessions
// stops further requests, even if the first reply was still in flight.
export function projectTransfer(send, progress) {
  let token,
    stopped = false
  const call = (transfer) => send({ op: 'projectFile', transfer })
  function cancel() {
    stopped = true
    if (token) call({ kind: 'cancel', token }).catch(() => {})
    token = undefined
  }
  async function part(transfer) {
    if (stopped) throw Error('已取消')
    const result = await call(transfer)
    token = result.token ?? token
    if (stopped) {
      cancel()
      throw Error('已取消')
    }
    return result
  }
  async function upload(file) {
    if (!file.size) throw Error('文件为空，请重新选择工程包')
    if (file.size > archiveLimit) throw Error('工程包不能超过 128 MiB')
    let offset = 0
    while (offset < file.size) {
      const slice = file.slice(offset, offset + archiveChunk)
      const data = await encode(slice)
      const result = await part({ kind: 'upload', token, offset, size: file.size, data })
      if (result.offset !== offset + slice.size) throw Error('文件传输中断，请重新选择')
      offset = result.offset
      progress(offset / file.size)
      if (offset === file.size && result.preview) return result
    }
    throw Error('未能读取目录，请重新选择工程包')
  }
  async function download(book, request) {
    const chunks = []
    let offset = 0,
      size,
      filename
    do {
      const result = await part(offset ? { kind: 'read', offset, token } : { kind: 'export', book, request })
      if (!offset) {
        size = result.size
        filename = projectFilename(result.title)
      }
      const bytes = Uint8Array.fromBase64
        ? Uint8Array.fromBase64(result.data)
        : Uint8Array.from(atob(result.data), (s) => s.charCodeAt(0))
      if (
        !bytes.length ||
        size !== result.size ||
        offset + bytes.length !== result.offset ||
        result.offset > size
      )
        throw Error('工程包不完整，请重新导出')
      chunks.push(bytes)
      offset = result.offset
      progress(offset / size)
    } while (offset < size)
    token = undefined
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob(chunks, { type: 'application/octet-stream' }))
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    return { filename, size }
  }
  return { upload, download, cancel }
}

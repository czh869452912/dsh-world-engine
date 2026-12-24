import { manuscriptFilename } from '../project/markdown.ts'

// Both entry points download the exact accepted revision and its delivery notice.
export async function downloadWork(action, head, work, title, staged) {
  const result = await action({ op: 'workExport', request: head.request, work })
  if (!result) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([result.markdown], { type: 'text/markdown;charset=utf-8' }))
  link.download = manuscriptFilename(title + (staged ? '-阶段稿' : ''), head.project.branch, head.base + 1)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

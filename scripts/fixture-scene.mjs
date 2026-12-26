// Shared by the deterministic DSH model and integration tests. A scene has
// an author-side source, a resolved action, and an explicit novel adaptation.
export function scriptedScene({ id, at, actor, chapter, scene, detail, paragraphs, relation }) {
  const title = scene ?? chapter ?? id
  return [
    {
      op: 'beat.put',
      id,
      title,
      threads: ['正文'],
      story: detail ?? title,
      intent: '查清' + title + '的异常',
      choice: detail ?? '亲自核实' + title + '的线索',
      stakes: '耽误下一班车',
      attempt: {
        id: 'scene-' + id,
        actor,
        at,
        fragment: { title, track: '正文', detail: detail ?? title, ...(relation && { relation }) }
      },
      scene: { show: [title], goal: '呈现' + title, stop: '保留下一场的线索' }
    },
    { op: 'advance', to: at },
    { op: 'work.write', unit: id, ...(chapter && { chapter }), paragraphs }
  ]
}

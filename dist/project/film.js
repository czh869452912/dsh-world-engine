export function duration(value) {
    return Math.round(value * 1000000) / 1000000;
}
export function shotRanges(rows, fps) {
    let cursor = 0;
    return rows.map((row) => {
        const start = cursor;
        cursor += row.seconds ?? 0;
        const frames = fps &&
            Math.round(cursor * fps) > Math.round(start * fps) &&
            Math.abs(start * fps - Math.round(start * fps)) < 1e-6 &&
            Math.abs(cursor * fps - Math.round(cursor * fps)) < 1e-6;
        return {
            start: duration(start),
            end: duration(cursor),
            ...(frames && { from: Math.round(start * fps), to: Math.round(cursor * fps) })
        };
    });
}
export function lineLabel(person) {
    return person.speaker + (person.cue ? '（' + person.cue + '）' : '');
}
// Public scene and shot numbers are part of the output. Keep internal unit
// IDs, planning notes and coverage requirements out of this portable text.
export function filmMarkdown(rows, fps, plain = false) {
    const speaker = (person) => plain ? lineLabel(person) : '**' + lineLabel(person) + '**';
    const ranges = shotRanges(rows, fps);
    return rows
        .map(({ text, caption, part, shot, seconds }, i) => {
        switch (part?.type) {
            case 'heading':
                return ((plain ? '' : '## ') +
                    [part.scene, part.setting, text, part.time].join('　') +
                    '\n\n' +
                    (part.cast.length ? '出场　' + part.cast.join('、') : '空镜') +
                    (part.silent ? '　·　无对白' : ''));
            case 'dialogue':
                return speaker(part) + '　' + text;
            case 'sound':
                return '声音　' + text;
            case 'end':
                return '收尾　' + text;
            case 'action':
                return text;
        }
        const { start, end, from, to } = ranges[i];
        const frames = from === undefined ? '' : ' · F' + from + '–' + (to - 1);
        return [
            (plain ? '' : '### ') +
                (shot?.id ?? '镜头 ' + (i + 1)) +
                ' · ' +
                start +
                '–' +
                end +
                ' 秒 · ' +
                seconds +
                ' 秒' +
                frames,
            shot && shot.framing + '　' + shot.camera,
            shot && '调度　' + shot.blocking,
            text,
            ...(shot?.dialogue?.map((d) => speaker(d) + '　' + d.line) ?? []),
            caption && '声音　' + caption,
            shot?.poses?.map((p) => 'F' + (p.frame + (from ?? 0)) + ' ' + p.pose).join('　'),
            shot && '衔接　' + shot.cut
        ]
            .filter(Boolean)
            .join('\n\n');
    })
        .join('\n\n');
}

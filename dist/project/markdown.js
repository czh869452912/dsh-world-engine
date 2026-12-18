// Keep manuscript export independent of the rest of the author workspace.
// Do not use a project dump, a diff or the current review selection here.
export function manuscriptMarkdown(pages) {
    return pages
        .map(({ chapter, text }, i) => {
        const title = chapter || '正文';
        const same = i > 0 && title === (pages[i - 1].chapter || '正文');
        return (same ? '' : '## ' + title + '\n\n') + text;
    })
        .join('\n\n');
}
export function manuscriptFilename(world, branch, version) {
    const clean = (text) => Array.from(text.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-'))
        .slice(0, 46)
        .join('')
        .trim();
    return [clean(world), clean(branch), 'v' + version].filter(Boolean).join('-') + '.md';
}

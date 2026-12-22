import type { Project } from './model.js';
export declare function manuscriptMarkdown(pages: Project['passages']): string;
export declare function manuscriptFilename(world: string, branch: string, version: number): string;

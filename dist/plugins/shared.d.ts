import type { Project } from '../project/model.js';
import type { Message, Outcome } from '../engine/index.js';
export declare function reportsByActor(events: Outcome[], at: number, include: (m: Message) => boolean): Map<string, {
    delivered: number;
    source: string;
    message: Message;
}[]>;
export declare function put<T>(items: T[], item: T, key: (v: T) => string): void;
export declare const byId: (v: {
    id?: string;
}) => string;
export declare function removeById(list: {
    id?: string;
}[], id: string): void;
export declare function removeDomain(p: Project, key: string): void;

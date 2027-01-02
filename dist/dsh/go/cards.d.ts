import type { Library } from '../../project/store.js';
export declare function watchSession(db: Library, session: string): () => void;
export declare function linkedReceipt(db: Library, session: string | undefined, value: string): string;
export declare function toolCard(title: string): (_: unknown, value: string) => {
    'dsh-go/view': {
        children: {
            type: string;
            text: string;
        }[];
        title?: string | undefined;
        v: number;
        type: string;
    };
} | null;

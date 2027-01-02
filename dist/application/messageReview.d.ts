import type { View } from '../knowledge/graph.js';
import type { storyTracks } from '../project/threads.js';
type Location = {
    at: number;
} & ({
    unit: string;
    row: number;
} | {
    beat: string;
    step: string;
});
export declare function messageReview(before: View, after: View, tracks: ReturnType<typeof storyTracks>): Location[];
export {};

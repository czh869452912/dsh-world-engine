export declare const modeIds: readonly ["general", "setting", "story", "auto"];
export type WritingMode = (typeof modeIds)[number];
export declare const writingModes: {
    general: {
        title: string;
        hint: string;
        guide: string;
    };
    setting: {
        title: string;
        hint: string;
        guide: string;
    };
    story: {
        title: string;
        hint: string;
        guide: string;
    };
    auto: {
        title: string;
        hint: string;
        guide: string;
    };
};
export declare function modeGuide(mode: WritingMode): string;

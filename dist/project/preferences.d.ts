export declare const modeIds: readonly ["general", "setting", "story", "auto", "analysis"];
export type WritingMode = (typeof modeIds)[number];
export declare const writingModes: {
    general: {
        title: string;
        hint: string;
        guide: string;
    };
    analysis: {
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
export declare const perspectives: readonly ["character", "external", "narrator", "global"];
export type Perspective = {
    perspective: (typeof perspectives)[number];
    actor?: string;
};
export type SettingGrant = {
    ref: string;
    field?: string;
    from: number;
    until?: number;
    stamp?: string;
    related?: true;
};
export type FollowView = Perspective & {
    work: string;
    title?: string;
    paused?: boolean;
    isolated?: boolean;
    voice?: string;
    references?: SettingGrant[];
    range?: 'new';
    since?: number;
    includeSide?: boolean;
};
export type AuthorSettings = Perspective & {
    offstage?: boolean;
    complete?: boolean;
    follow: boolean;
    primary?: string;
    views?: FollowView[];
};
export declare const defaultSettings: AuthorSettings;
export declare function pointOfView(settings: Perspective): {
    pov: string;
    view?: undefined;
} | {
    view: "narrator" | "external" | "global";
    pov?: undefined;
};
export declare function viewCards(s?: AuthorSettings): FollowView[];
export declare function activeViews(s?: AuthorSettings): FollowView[];
export declare const perspectiveNames: {
    character: string;
    external: string;
    narrator: string;
    global: string;
};

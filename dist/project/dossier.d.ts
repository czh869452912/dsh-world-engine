export declare const templates: {
    readonly character: {
        readonly title: "人物";
        readonly code: "CHR";
        readonly core: readonly ["性别", "身份"];
        readonly suggest: readonly ["年龄", "外貌", "动机", "说话方式"];
    };
    readonly faction: {
        readonly title: "势力";
        readonly code: "ORG";
        readonly core: readonly ["性质", "目标"];
        readonly suggest: readonly ["活动范围", "资源", "组织结构"];
    };
    readonly location: {
        readonly title: "地点";
        readonly code: "LOC";
        readonly core: readonly ["类型", "方位"];
        readonly suggest: readonly ["环境", "进入条件", "地标"];
    };
    readonly object: {
        readonly title: "物品";
        readonly code: "OBJ";
        readonly core: readonly ["类别", "用途"];
        readonly suggest: readonly ["材质", "来历", "使用限制"];
    };
    readonly thread: {
        readonly title: "故事线";
        readonly code: "ARC";
        readonly core: readonly ["核心问题", "阶段"];
        readonly suggest: readonly ["起点", "冲突", "收束条件"];
    };
    readonly lore: {
        readonly title: "世界观";
        readonly code: "LAW";
        readonly core: readonly ["范围", "内容"];
        readonly suggest: readonly ["代价", "例外", "依据"];
    };
};
export type EntityKind = keyof typeof templates;
export declare const entityRef: RegExp;
export declare const affiliation: (r: {
    from: string;
    to: string;
    label: string;
    membership?: boolean;
}) => boolean;
export type Profile = Record<string, string | number | boolean>;
export declare const kinds: EntityKind[];
export declare const isEntityKind: (kind: string) => kind is EntityKind;
export declare const unknownField = "\u5F85\u5B9A";
export declare const fieldLimit = 32;
export declare const orderedProfile: (profile?: Profile) => {
    [k: string]: string | number | boolean;
} | undefined;
export declare const validField: (key: string) => boolean;
export declare function profileFor(kind: EntityKind, fields?: Profile): Profile;
export declare function pendingFields(kind: EntityKind, fields?: Profile): ("性别" | "身份" | "性质" | "目标" | "类型" | "方位" | "类别" | "用途" | "核心问题" | "阶段" | "范围" | "内容")[];
export declare function bookFields(kind: EntityKind, entities?: {
    kind: EntityKind;
    profile?: Profile;
}[]): {
    key: string;
    type: string;
    count: number;
}[];
export declare const profileGuide: string;

import type { Entity } from './model.js';
import type { SettingGrant } from './preferences.js';
export declare function pinSettings(entities: Entity[], grants: SettingGrant[], old: SettingGrant[]): {
    stamp: string;
    related?: true | undefined;
    ref: string;
    field: string | undefined;
    from: number;
    until: number | undefined;
}[];
export declare function visibleSetting(entity: Entity | undefined, g: SettingGrant): {
    name: string;
    field?: undefined;
    value?: undefined;
} | {
    name: string;
    field: string;
    value: string | number | boolean;
} | undefined;

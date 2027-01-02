import type { Entity } from './model.js';
import type { FollowView, SettingGrant } from './preferences.js';
export declare function suggestedReferences(entities: Entity[], view: FollowView, through: number): SettingGrant[];
export declare function knowledgeOptions(entities: Entity[]): {
    ref: string;
    name: string;
    field: string;
    value: string | number | boolean;
    related: boolean;
}[];

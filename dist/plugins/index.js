import { anchors } from './anchors.js';
import { evidence } from './evidence.js';
import { script } from './script.js';
import { novel, comic, storyboard } from './works.js';
import { screenplay, shootingBoard } from './film.js';
import { responses } from './responses.js';
import { perspectivesDomain } from './perspectives.js';
import { routines } from './routines.js';
import { opportunities } from './opportunities.js';
import { diplomacy } from './diplomacy.js';
import { surety } from './surety.js';
import { practices } from './practice.js';
import { agency } from './agency.js';
import { storylines } from './storylines.js';
import { society } from './society.js';
import { geography } from './geography.js';
import { workbench } from './workbench.js';
import { tasks } from './tasks.js';
import { simulation } from './simulation.js';
import { characters } from './characters.js';
import { narrative } from './narrative.js';
import { assets } from './assets.js';
import { Registry } from '../services/registry.js';
export const builtin = [
    simulation,
    anchors,
    evidence,
    perspectivesDomain,
    responses,
    characters,
    narrative,
    script,
    ...[novel, comic, screenplay, shootingBoard].map((m) => ({
        id: m.id,
        workModules: m === shootingBoard ? [m, storyboard] : [m],
        appliesTo: (v) => !!v.project.works?.some((w) => w.module === m.id)
    })),
    assets,
    tasks,
    workbench,
    geography,
    society,
    storylines,
    agency,
    diplomacy,
    surety,
    practices,
    opportunities,
    routines
];
export const defaults = new Registry(builtin);

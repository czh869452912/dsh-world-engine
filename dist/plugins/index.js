import { anchors } from './anchors.js';
import { responses } from './responses.js';
import { perspectivesDomain } from './perspectives.js';
import { routines } from './routines.js';
import { opportunities } from './opportunities.js';
import { diplomacy } from './diplomacy.js';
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
    perspectivesDomain,
    responses,
    characters,
    narrative,
    assets,
    tasks,
    workbench,
    geography,
    society,
    storylines,
    agency,
    diplomacy,
    opportunities,
    routines
];
export const defaults = new Registry(builtin);

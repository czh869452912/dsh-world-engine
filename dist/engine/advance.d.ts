import { type Run, type Scenario } from './model.js';
/** Budget counts atomic decision rounds. Empty stretches cost no rounds. */
export declare function advance(world: Scenario, horizon: number, options?: AdvanceOptions): Run;
type AdvanceOptions = {
    from?: Run;
    budget?: number;
    stopAtEvent?: boolean;
};
/** Pause before each atomic round. The cursor is borrowed until the next call. */
export declare function advanceRounds(world: Scenario, horizon: number, options?: AdvanceOptions): Generator<{
    next: number;
    run: Run;
}, Run>;
export {};

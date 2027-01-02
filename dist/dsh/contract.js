import { createTypertRemoteInfo } from '@deepseek-ai/dsh-typert-protocol/remote-info';
import { z } from 'zod4';
// A single stable wire envelope. Domain commands are validated again before dispatch.
const codec = {
    mode: 'strict',
    typeSymbol: '@czh869452912/dsh-world-engine#json',
    create: () => z.string(),
    jsonSchema: { type: 'string' }
};
export const remote = createTypertRemoteInfo({
    package: '@czh869452912/dsh-world-engine',
    methods: {
        'worldEngine/dispatch': {
            service: 'worldEngine',
            invocation: { kind: 'direct' },
            parameters: [{ name: 'request', source: 'json', codec, strictCodec: codec }],
            result: codec
        }
    }
}, z);
export const TYPERT = {
    package: remote.package,
    face: 'host',
    schemas: [],
    get invocations() {
        return remote.descriptors;
    },
    model: { services: [], events: [], objects: [] }
};

import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
const compress = promisify(gzip);
// The official host transports a single string. Only an opted-in local
// author can receive this representation. Ordinary JSON is always valid.
export async function encodeResponse(json, accepted) {
    const min = 256 * 1024;
    if (accepted !== 'gzip' || json.length * 3 < min || (json.length < min && Buffer.byteLength(json) < min))
        return json;
    try {
        const bytes = await compress(json, { level: 1 });
        if (4 * Math.ceil(bytes.length / 3) + 5 < json.length)
            return 'gzip:' + bytes.toString('base64');
    }
    catch {
        // A completed edit must not be retried just because compression failed.
    }
    return json;
}

import onHeaders from 'on-headers';
const root = '/dsh-go/v1/canvas/@czh869452912/dsh-world-engine/';
const assets = new Set(['atlas', 'desk'].flatMap((id) => ['index.html', id + '.js', id + '.css'].map((name) => root + 'world-' + id + '/' + name)));
// Go 2.3.3 caches the raw HTTP bytes for each canvas file, then serves
// them to WebView without the transport encoding. Preserve those bytes
// at the DSH web server. The bridge still owns routing, admission and data.
export const canvasTransport = (request, response, next) => {
    const path = request.url?.split('?', 1)[0];
    if ((request.method === 'GET' || request.method === 'HEAD') && path?.startsWith('/dsh-go/v1/canvas/')) {
        let name;
        try {
            name = decodeURIComponent(path);
        }
        catch {
            return next();
        }
        if (assets.has(name))
            onHeaders(response, () => {
                if (response.statusCode !== 200)
                    return;
                const cache = String(response.getHeader('cache-control') ?? 'no-store');
                if (!/\bno-transform\b/i.test(cache))
                    response.setHeader('cache-control', cache + ', no-transform');
            });
    }
    return next();
};
export function protectCanvasBytes(ctx) {
    const transport = ctx;
    transport.on('webserver/request', canvasTransport, { prepend: true });
}

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import { openWorld } from '../services/world.js';
import { id } from './schema.js';
const command = z.discriminatedUnion('op', [
    z.object({ op: z.literal('list') }),
    z.object({
        op: z.literal('focus'),
        book: id,
        target: z
            .object({
            base: z.number().int(),
            passage: id,
            actor: id.optional(),
            start: z.number().int(),
            end: z.number().int()
        })
            .nullable()
            .optional()
    }),
    z.object({ op: z.literal('read'), request: id }),
    z.object({
        op: z.literal('propose'),
        request: id,
        book: id,
        base: z.number().int().min(0),
        label: id,
        project: z.unknown()
    }),
    z.object({ op: z.literal('decide'), request: id, approve: z.boolean() })
]);
export function serve(database) {
    const ready = openWorld(database);
    const server = createServer(async (req, res) => {
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
        res.setHeader('X-Content-Type-Options', 'nosniff');
        const host = '127.0.0.1:' + req.socket.localPort;
        if (req.headers.host !== host || (req.headers.origin && req.headers.origin !== 'http://' + host)) {
            res.writeHead(403).end();
            return;
        }
        try {
            if (req.method === 'GET' && (req.url === '/' || req.url === '/studio.js')) {
                const js = req.url === '/studio.js';
                const page = await readFile(new URL(js ? '../studio.js' : '../studio.html', import.meta.url));
                res
                    .writeHead(200, { 'Content-Type': (js ? 'text/javascript' : 'text/html') + ';charset=utf-8' })
                    .end(page);
                return;
            }
            if (req.method !== 'POST' ||
                req.url !== '/world' ||
                req.headers['content-type'] !== 'application/json') {
                res.writeHead(404).end();
                return;
            }
            const buffers = [];
            let length = 0;
            for await (const chunk of req) {
                length += chunk.length;
                if (length > 8 * 1024 * 1024)
                    throw Error('工程超过单次提交 8 MiB 上限');
                buffers.push(chunk);
            }
            const c = command.parse(JSON.parse(Buffer.concat(buffers).toString()));
            const { db } = await ready;
            const data = c.op === 'list'
                ? db.list()
                : c.op === 'focus'
                    ? c.target === undefined
                        ? (db.focus(c.book) ?? null)
                        : db.setFocus(c.book, c.target)
                    : c.op === 'read'
                        ? db.read(c.request)
                        : c.op === 'decide'
                            ? db.decide(c.request, c.approve)
                            : db.propose(c.book, c.base, c.label, c.project, c.request);
            res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
        }
        catch (e) {
            res
                .writeHead(400, { 'Content-Type': 'application/json' })
                .end(JSON.stringify({ error: String(e).slice(0, 800) }));
        }
    });
    server.on('close', async () => (await ready).close());
    return server;
}

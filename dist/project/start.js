import { resolve } from 'node:path';
import { serve } from './http.js';
const database = resolve(process.env.DSH_WORLD_DB || '.world/library.db');
const port = Number(process.env.PORT || 4317);
const server = serve(database);
server.listen(port, '127.0.0.1', () => {
    const address = server.address();
    console.log('World Engine   http://127.0.0.1:' + (address && typeof address !== 'string' ? address.port : port));
    console.log('DSH_WORLD_DB=' + database);
});

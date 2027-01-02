import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Context } from '@deepseek-ai/cordis';
type Handler = (request: IncomingMessage, response: ServerResponse, next: () => Promise<void>) => Promise<void>;
export declare const canvasTransport: Handler;
export declare function protectCanvasBytes(ctx: Context): void;
export {};

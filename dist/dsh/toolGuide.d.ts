import type { ToolDefinition } from '@deepseek-ai/dsh-tools';
type Guide = {
    id: string;
    description: string;
    parameters: Record<string, unknown>;
};
export declare class ToolGuide {
    private readonly entries;
    get(key: string): Guide | undefined;
    present(tool: ToolDefinition): ToolDefinition;
}
export {};

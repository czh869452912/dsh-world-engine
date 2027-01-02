export declare class ArchiveWriter {
    private ids;
    private size;
    get shared(): boolean;
    lines(item: unknown): Generator<Buffer<ArrayBuffer>, void, unknown>;
}
export declare class ArchiveReader {
    private chunks;
    private used;
    private size;
    record(line: Buffer): Buffer<ArrayBufferLike> | undefined;
    finish(): void;
}

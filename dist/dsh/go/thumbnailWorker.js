// Executed only on a local preview request. Re-encode decoded pixels so
// the panel never receives the source file or its embedded metadata.
import { parentPort, workerData } from 'node:worker_threads';
import { imageSize } from 'image-size';
import { PhotonImage, SamplingFilter, resize } from '@cf-wasm/photon/node';
function thumbnail(bytes) {
    const { width, height, type, orientation = 1 } = imageSize(bytes);
    if (!['png', 'jpg', 'webp'].includes(type ?? '') ||
        !width ||
        !height ||
        width > 8192 ||
        height > 8192 ||
        width * height > 16000000)
        return;
    const original = PhotonImage.new_from_byteslice(bytes);
    if (original.get_width() !== width || original.get_height() !== height)
        return;
    const swap = orientation >= 5 && orientation <= 8;
    for (const side of [400, 304, 220, 156, 104, 72]) {
        const scale = Math.min(1, side / Math.max(width, height));
        const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
        const small = resize(original, w, h, SamplingFilter.Triangle);
        const pixels = small.get_raw_pixels();
        small.free();
        // Apply EXIF orientation after shrinking. No full-size rotated copy.
        const rgba = new Uint8Array(pixels.length);
        let alpha = false;
        for (let i = 0; i < w * h; i++) {
            const x = i % w, y = Math.floor(i / w);
            const dx = [2, 3, 7, 8].includes(orientation) ? w - 1 - x : x;
            const dy = [3, 4, 6, 7].includes(orientation) ? h - 1 - y : y;
            const offset = swap ? dx * h + dy : dy * w + dx;
            rgba.set(pixels.subarray(i * 4, i * 4 + 4), offset * 4);
            if (pixels[i * 4 + 3] !== 255)
                alpha = true;
        }
        const image = new PhotonImage(rgba, swap ? h : w, swap ? w : h);
        const jpeg = !alpha && Math.max(w, h) > 96;
        const output = jpeg ? image.get_bytes_jpeg(76) : image.get_bytes_webp();
        image.free();
        if (output.length > 18000)
            continue;
        const mime = jpeg ? 'jpeg' : 'webp';
        return {
            src: 'data:image/' + mime + ';base64,' + Buffer.from(output).toString('base64'),
            aspect: swap ? h / w : w / h
        };
    }
}
try {
    parentPort?.postMessage(thumbnail(workerData));
}
catch {
    parentPort?.postMessage(undefined);
}

// Accept a small, explicit set of native media containers. Never read a path
// or dereference a manuscript URI. The browser only gets a typed local Blob.
export function matches(data, mime) {
    const sig = (s, at = 0) => data.subarray(at, at + s.length).toString('latin1') === s;
    const contains = (s) => data.includes(Buffer.from(s, 'latin1'));
    switch (mime) {
        case 'image/jpeg':
            return sig('\xff\xd8\xff') && contains('\xff\xda') && contains('\xff\xd9');
        case 'image/png':
            return sig('\x89PNG\r\n\x1a\n') && sig('IHDR', 12) && contains('IDAT') && contains('IEND');
        case 'image/webp':
            return sig('RIFF') && sig('WEBP', 8) && sig('VP8', 12) && data.length > 20;
        case 'audio/mpeg':
            return data.length > 32 && (sig('ID3') || (data[0] === 255 && (data[1] & 0xe0) === 0xe0));
        case 'audio/wav':
            return sig('RIFF') && sig('WAVE', 8) && contains('fmt ') && contains('data') && data.length > 44;
        case 'audio/ogg':
            return (sig('OggS') && data.length > 27 && (contains('OpusHead') || contains('vorbis') || contains('fLaC')));
        case 'video/mp4':
            return sig('ftyp', 4) && contains('moov') && contains('mdat') && contains('vide');
        case 'video/webm':
            return (sig('\x1a\x45\xdf\xa3') &&
                data.subarray(0, 256).includes('webm') &&
                contains('\x18\x53\x80\x67') &&
                contains('\x1f\x43\xb6\x75') &&
                contains('V_'));
        default:
            return false;
    }
}

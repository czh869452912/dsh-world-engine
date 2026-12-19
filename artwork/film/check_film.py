"""Inspect encoded deliveries, the image sequences and the printed sound stems."""

import argparse
import hashlib
import json
import subprocess
from fractions import Fraction

import cv2
import numpy as np
from PIL import Image
from scipy.io import wavfile
from scipy.signal import correlate
from score import SR
from soundstage import measure, rms
from timeline import (
    BEAT,
    DAYBREAK,
    FEED,
    FFMPEG,
    FFPROBE,
    FPS,
    GAME,
    HERE,
    LAND,
    LENGTH,
    LOCK,
    MATCH,
    OUT,
    PICK,
    PLATES,
    PLAY,
    PROP,
    SETS,
    SHORT_LENGTH,
    VERTICAL_PICK,
    VISION,
    VISION_LENGTH,
)
from titles import REPO

SOURCE_SHA256 = "36ab911114d22ad4821128b5e144da251443c5efd3891f6b67d6dab38ec499d6"
SPF = SR // FPS


def require(condition, what):
    if not condition:
        raise ValueError(what)


def hash_file(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def streams(path):
    entries = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_streams", "-print_format", "json", str(path)]
    )
    return {s["codec_type"]: s for s in json.loads(entries)["streams"]}


def negative(root, width, legacy=False):
    sets = ("harbor", "paper", "coast") if legacy else SETS
    frames = tracks = 0
    for rig in sets:
        for name in SETS[rig]:
            for i in range(PLATES[name][1]):
                p = root / name / f"{i:04}.png"
                with Image.open(p) as image:
                    require(image.size == (width, width * 9 // 16), p)
                frames += 1
                if name not in ("letter", "mark"):
                    data = json.loads(p.with_suffix(".json").read_text(encoding="utf8"))
                    require(data and all(len(a) == 3 and np.isfinite(a).all() for a in data.values()), p)
                    if name == "editions":
                        require({"die0", "die1"} <= data.keys(), f"Missing cover anchors: {p}")
                    tracks += 1
    if not legacy:
        # On the last frame of the fly-through the optical axis, head and depth
        # should coincide with the matching pose on the lens close-up rig.
        keys = ("optic", "beacon")
        poses = [json.loads((root / name / "0089.json").read_text()) for name in ("volume", "optic")]
        for key in keys:
            require(np.allclose(poses[0][key], poses[1][key], atol=0.01, rtol=0), f"Lens handoff: {key}")
    return {"plates": frames, "tracking": tracks, "width": width}


def audio_report(name, count):
    """Check time base, lossless sum, waveform and impact positions before AAC."""
    root = VISION / "Audio"
    parts = {}
    for label in ("Score", "Foley", "Room", "Bus"):
        f = root / f"{name} - {label}.wav"
        sr, data = wavfile.read(f)
        require(sr == SR and data.shape == (count * SPF, 2) and data.dtype == np.float32, f)
        require(np.isfinite(data).all() and np.max(abs(data)) < 1, f)
        parts[label] = data
    bus = parts["Bus"]
    residual = float(np.max(abs(parts["Score"] + parts["Foley"] + parts["Room"] - bus)))
    require(residual < 1e-6, "Stems do not sum to the mix.")
    graph = np.max(np.abs(bus.reshape(-1, 250, 2)), axis=(1, 2))
    require(np.array_equal(graph, np.load(root / (name + ".npy"))), "Timeline waveform differs from Bus.")
    wav = streams(root / (name + ".wav"))["audio"]
    require(
        wav["codec_name"] == "pcm_s24le"
        and wav["channels"] == 2
        and int(wav["sample_rate"]) == SR
        and int(wav["duration_ts"]) == len(bus),
        "24-bit master duration or format",
    )
    # scipy left-aligns 24-bit PCM in int32. Allow for triangular dither plus quantisation.
    _, pcm = wavfile.read(root / (name + ".wav"))
    delta = float(np.max(abs(pcm / 2**31 - bus)) * 2**23)
    require(delta <= 2, f"Master and floating-point mix differ by {delta} LSB")
    mono = 20 * np.log10(rms(np.mean(bus, axis=1)) / rms(bus))
    require(mono > -3, f"Excessive cancellation when summed to mono: {mono:.1f} dB")
    # Compare complete musical bars. The last bar intentionally fades into the credits.
    music = parts["Score"].reshape(-1, 4 * BEAT * SPF, 2)
    levels = 10 * np.log10(np.mean(music**2, axis=(1, 2), dtype=np.float64))
    drop = float(np.min(np.diff(levels[:-1])))
    require(drop > -5, "Abrupt music drop between full bars")
    stage = (
        (("choice", 240 + VERTICAL_PICK),)
        if count == SHORT_LENGTH
        else (
            ("run", 212),
            ("tracks", 813),
            ("relations", 845),
            ("stop", 1081),
            ("choice", 1110 + PICK),
            ("wax", 1290 + MATCH),
            ("metal", PROP + LOCK),
            ("game", GAME + PLAY),
            ("arrival", GAME + LAND),
        )
    )
    times = {}
    for label, frame in stage:
        # Check for a concrete transient at the declared frame, not an echo after it.
        at = frame * SPF
        wave = np.max(abs(parts["Foley"][at : at + SPF]), axis=1)
        peak = float(np.max(wave))
        require(peak > 0.02, f"Missing {label} impact at frame {frame}")
        onset = int(np.argmax(wave >= peak * 0.25))
        require(onset < 0.012 * SR, f"Late {label} impact at frame {frame}")
        times[label] = [frame, round(1000 * onset / SR, 2)]
    feeds = (139,) if count == SHORT_LENGTH else (540, 660)
    for start in feeds:
        for offset in FEED:
            i = (start + offset) * SPF
            require(rms(parts["Foley"][i : i + 9 * SPF]) > 0.002, f"Missing paper feed at {start + offset}")
    return {
        "frames": count,
        "stereo_samples": len(bus),
        "max_sum_error": residual,
        "max_print_error_lsb": delta,
        "mono_fold_db": round(float(mono), 2),
        "rms_per_bar_db": levels.round(2).tolist(),
        "worst_bar_drop_db": round(drop, 2),
        "cues_frame_ms": times,
    }


def sync(path, source, count, *, sparse=False):
    """AAC may have padding at the end. Look for delay at three positions in the movie."""
    raw = subprocess.check_output(
        [
            FFMPEG,
            "-nostdin",
            "-v",
            "error",
            "-i",
            str(path),
            "-map",
            "0:a:0",
            "-ac",
            "1",
            "-ar",
            str(SR),
            "-f",
            "f32le",
            "pipe:1",
        ]
    )
    audio = np.frombuffer(raw, dtype="<f4")
    require(count * SPF <= len(audio) < count * SPF + 1024, f"Unexpected AAC padding in {path.name}")
    raw = subprocess.check_output(
        [
            FFMPEG,
            "-nostdin",
            "-v",
            "error",
            "-i",
            str(source),
            "-ac",
            "1",
            "-ar",
            str(SR),
            "-f",
            "f32le",
            "pipe:1",
        ]
    )
    original = np.frombuffer(raw, dtype="<f4")
    offsets = []
    positions = (SR, count * SPF // 2, count * SPF - 3 * SR)
    if sparse:
        # A solo foley print can be silent at all three reference times. Check
        # a strong contact in each non-silent third, away from codec padding.
        starts = np.arange(SPF, len(original) - SR - SPF + 1, SR // 2)
        peaks = np.array([rms(original[i : i + SR]) for i in starts])
        positions = [
            int(starts[group[np.argmax(peaks[group])]])
            for group in np.array_split(np.arange(len(starts)), 3)
            if np.max(peaks[group]) > 1e-5
        ]
        if not positions:
            require(rms(audio) < 1e-4, "Unexpected audio in silence")
    for at in positions:
        a = original[at : at + SR]
        b = audio[at - SPF : at + SR + SPF]
        corr = correlate(b, a, mode="valid", method="fft")
        idx = int(np.argmax(corr))
        coeff = float(np.corrcoef(a, b[idx : idx + SR])[0, 1])
        require(abs(idx - SPF) <= 1 and coeff > 0.97, f"AAC alignment in {path.name} at sample {at}")
        offsets.append([idx - SPF, round(coeff, 6)])
    return offsets


def qr_read(frame):
    detector = cv2.QRCodeDetector()
    # Full output, then a smaller screen. Do not re-create a QR from the source.
    for picture in (frame, cv2.resize(frame, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)):
        text = detector.detectAndDecode(picture)[0]
        if text:
            return text
    return ""


def scan(path, width, height, count, join, qr):
    movie = cv2.VideoCapture(str(path))
    require(movie.isOpened(), path)
    # Count only frames that decode, and inspect every one for blank leaders.
    decoded = 0
    blacks = []
    change = {}
    targets = set()
    if qr:
        targets = {count - 40, count - 16, count - 1}
    found = []
    last = None
    while True:
        ok, img = movie.read()
        if not ok:
            break
        i = decoded
        require(img.shape[:2] == (height, width), f"Unexpected frame geometry at {i}")
        small = cv2.resize(img, (96, 170) if height > width else (170, 96), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        if gray.max() < 26 or (gray.mean() < 10 and gray.std() < 1.5):
            blacks.append(i)
        if i in targets:
            uri = qr_read(img)
            require(uri == "https://" + REPO, f"Unrecognized QR in {path.name} frame {i}: {uri}")
            found.append(i)
        if join is not None and abs(i - join) <= 5:
            pic = cv2.resize(img, (960, 540), interpolation=cv2.INTER_AREA)
            if last is not None:
                change[i - join] = round(float(cv2.absdiff(pic, last).mean()), 3)
            last = pic
        decoded += 1
    movie.release()
    require(decoded == count, f"{path.name}: decoded {decoded} frames")
    require(not blacks, f"Unexpected blank frames in {path.name}: {blacks[:12]}")
    if join is not None:
        median = np.median([x for k, x in change.items() if k != 0])
        require(change[0] < max(4, median * 2.1), f"Check sea transition in {path.name}: {change}")
    return {
        "decoded": decoded,
        "blank_frames": blacks,
        "qr_frames": found,
        "join": join,
        "mean_rgb_delta_around_join": change,
    }


def output(path, w, h, count, baseline=False):
    s = streams(path)
    v, a = s["video"], s["audio"]
    require(v["codec_name"] == "h264" and v["pix_fmt"] == "yuv420p", path)
    require(int(v["nb_frames"]) == count and (v["width"], v["height"]) == (w, h), path)
    require(Fraction(v["r_frame_rate"]) == FPS and Fraction(v["avg_frame_rate"]) == FPS, path)
    require(
        all(v[name] == "bt709" for name in ["color_space", "color_primaries", "color_transfer"])
        and v["color_range"] == "tv",
        path,
    )
    require(a["codec_name"] == "aac" and int(a["sample_rate"]) == SR and a["channels"] == 2, path)
    for stream in (v, a):
        require(
            abs(float(stream["start_time"])) < 1 / SR
            and abs(float(stream["duration"]) - count / FPS) < 0.001,
            path,
        )
    join = 1290 if baseline else DAYBREAK if w > h else None
    print("Decoding", path.name, flush=True)
    report = scan(path, w, h, count, join, not baseline)
    wav = (OUT if baseline else VISION) / "Audio" / ("Vertical.wav" if h > w else "West Light.wav")
    report["audio_offset_samples_and_correlation"] = sync(path, wav, count)
    loud = measure(path)
    require(-15.3 < loud["i"] < -13.1 and loud["tp"] < -0.8, f"Check encoded levels: {loud}")
    report.update(size=[w, h], audio=loud, bytes=path.stat().st_size, sha256=hash_file(path))
    print(path.name, count, loud, flush=True)
    return report


def main():
    options = argparse.ArgumentParser(description=__doc__)
    group = options.add_mutually_exclusive_group()
    group.add_argument("--draft", action="store_true", help="Check the two low-sample workprints")
    group.add_argument("--baseline", action="store_true", help="Check the 65 second rebuild")
    args = options.parse_args()
    base = OUT if args.baseline else VISION
    release = base / "Release"
    report = {}
    if args.baseline:
        require(hash_file(HERE / "West-Light-1080p.mp4") == SOURCE_SHA256, "Original 1080p reference")
        movies = [
            (release / f"West-Light-{label}.mp4", w, h, LENGTH)
            for label, w, h in [("4K", 3840, 2160), ("1080p", 1920, 1080)]
        ]
    else:
        report["audio"] = [
            audio_report(name, n) for name, n in [("West Light", VISION_LENGTH), ("Vertical", SHORT_LENGTH)]
        ]
        if args.draft:
            movies = [
                (base / "offline-proxy.mp4", 1280, 720, VISION_LENGTH),
                (base / "portrait-proxy.mp4", 540, 960, SHORT_LENGTH),
            ]
        else:
            movies = [
                (release / "West-Light-Vision-4K.mp4", 3840, 2160, VISION_LENGTH),
                (release / "West-Light-Vision-1080p.mp4", 1920, 1080, VISION_LENGTH),
                (release / "West-Light-Vertical.mp4", 1080, 1920, SHORT_LENGTH),
            ]
    report["negative"] = negative(
        OUT / ("workprint" if args.draft else "plates"), 960 if args.draft else 3840, args.baseline
    )
    report["movies"] = {p.name: output(p, w, h, n, args.baseline) for p, w, h, n in movies}
    summary = base / ("workprint-check.json" if args.draft else "release-check.json")
    summary.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    print("Passed", summary, flush=True)


if __name__ == "__main__":
    main()

"""Build the 65 s reference or the 90 s and 20 s vision cuts, including audio."""

import argparse
import shutil
import subprocess
import sys

from timeline import FFMPEG, FFPROBE, HERE, OUT, PLATES

# A check frame for each rig, with no dependency on another shot or on music.
RIGS = (
    ("harbor", 24, "optic", 48),
    ("paper", 24, "seal", 45),
    ("coast", 36, "dawn", 67),
    ("press", 24, "match", 96),
    ("relic", 24, "relic", 62),
    ("voyage", 24, "play", 79),
    ("volume", 24, "volume", 33),
)


def run(script, *args):
    subprocess.run([sys.executable, "-X", "utf8", str(HERE / script), *args], check=True)


def preflight():
    from graphics import face

    for kind in ("sans", "serif", "num", "mono", "pen", "display"):
        face(kind, 400)
    face("mono", 700)
    for option, name in (("-encoders", "libx264"), ("-encoders", "aac"), ("-filters", "loudnorm")):
        info = subprocess.check_output([FFMPEG, "-hide_banner", option])
        if name.encode() not in info:
            raise RuntimeError(f"Missing FFmpeg component: {name}")
    print(subprocess.check_output([FFPROBE, "-version"]).decode().splitlines()[0], flush=True)


def original_mix():
    audio = OUT / "Audio"
    audio.mkdir(parents=True, exist_ok=True)
    # Keep an existing custom mix and its matching on-screen waveform together.
    pair = [audio / f"West Light.{ext}" for ext in ("wav", "npy")]
    if not any(path.exists() for path in pair):
        for path in pair:
            shutil.copyfile(HERE / "Audio" / path.name, path)
    if not all(path.is_file() for path in pair):
        raise RuntimeError("Incomplete West Light audio pair. Restore both files or run score.py.")


def stills():
    import cv2
    import finish
    from edit import compose

    finish.PORT = OUT / "check"
    for rig, _, shot, index in RIGS:
        frame = compose(PLATES[shot][0] + index, 640, vision=rig not in ("harbor", "paper", "coast"))
        path = finish.PORT / f"{shot}.png"
        if not cv2.imwrite(str(path), frame):
            raise OSError(path)
        print(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "mode",
        choices=("check", "full", "preview", "vision"),
        help="check seven stills, full 65s baseline, preview/vision both new cuts",
    )
    parser.add_argument("--cpu", action="store_true")
    args = parser.parse_args()
    preflight()
    if args.mode == "full":
        original_mix()
    elif args.mode in ("vision", "preview"):
        run("music.py")
        run("music.py", "--short")

    sets = RIGS[:3] if args.mode == "full" else RIGS
    for scene, samples, shot, index in sets:
        options = ["--cpu"] if args.cpu else []
        if args.mode == "check":
            options += [
                "--shots",
                shot,
                "--frames",
                str(index),
                "--width",
                "640",
                "--samples",
                "2",
                "--folder",
                "check",
                "--force",
            ]
        elif args.mode == "preview":
            options += ["--width", "960", "--samples", "3", "--folder", "workprint"]
        else:
            options += ["--samples", str(samples), "--save"]
        run("render.py", scene, *options)

    if args.mode == "check":
        stills()
    elif args.mode == "full":
        run("edit.py")
    else:
        flags = ["--draft"] if args.mode == "preview" else []
        extra = [*flags, "--workprint"] if flags else []
        run("edit.py", "--vision", *extra)
        run("edit.py", "--short", *extra)
        run("check_film.py", *flags)
        run("keyart.py", "--render", *flags, *(["--cpu"] if args.cpu else []))
        run("proof.py", *flags)
        run("screening.py", *flags)


if __name__ == "__main__":
    main()

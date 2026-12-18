"""Check three shots or rebuild the horizontal draft from source."""
import argparse
import shutil
import subprocess
import sys

from timeline import HERE, OUT, PLATES


def run(script, *args):
    subprocess.run([sys.executable, "-X", "utf8", str(HERE / script), *args], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("check", "full"))
    parser.add_argument("--cpu", action="store_true")
    args = parser.parse_args()
    check = args.mode == "check"

    from graphics import face
    for kind in ("sans", "serif", "num", "mono", "pen", "display"):
        face(kind, 400)
    face("mono", 700)
    for option, name in (("-encoders", "libx264"), ("-encoders", "aac"), ("-filters", "loudnorm")):
        info = subprocess.check_output(["ffmpeg", "-hide_banner", option])
        if name.encode() not in info:
            raise RuntimeError(f"Missing FFmpeg component: {name}")

    if not check:
        audio = OUT / "Audio"
        audio.mkdir(parents=True, exist_ok=True)
        # Keep an existing custom mix and its matching on-screen waveform together.
        pair = [audio / f"West Light.{ext}" for ext in ("wav", "npy")]
        if not any(path.exists() for path in pair):
            for path in pair:
                shutil.copyfile(HERE / "Audio" / path.name, path)
        if not all(path.is_file() for path in pair):
            raise RuntimeError("Incomplete West Light audio pair. Restore both files or run score.py.")

    shots = [("harbor", 24, "optic", 48), ("paper", 24, "seal", 45), ("coast", 36, "dawn", 67)]
    for scene, samples, shot, index in shots:
        options = ["--cpu"] if args.cpu else []
        if check:
            options += ["--shots", shot, "--frames", str(index), "--width", "640",
                        "--samples", "2", "--folder", "check", "--force"]
        else:
            options += ["--samples", str(samples), "--save"]
        run("render.py", scene, *options)

    if check:
        import cv2
        import finish
        from edit import compose
        finish.PORT = OUT / "check"
        for _, _, shot, index in shots:
            frame = compose(PLATES[shot][0] + index, 640)
            path = finish.PORT / f"{shot}.png"
            if not cv2.imwrite(str(path), frame):
                raise OSError(path)
            print(path)
    else:
        run("edit.py")


if __name__ == "__main__":
    main()

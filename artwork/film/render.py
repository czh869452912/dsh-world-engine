"""Build editable Blender projects. Render local frame ranges, one plate at a time."""
import argparse
import json
import time
import importlib
from pathlib import Path

import bpy
from PIL import Image

import studio
from timeline import OUT, PLATES, SETS


def device(scene, cpu):
    if not cpu:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for api in ('OPTIX','CUDA','HIP','METAL','ONEAPI'):
            try:
                prefs.compute_device_type=api
                prefs.get_devices()
                if not any(d.type==api for d in prefs.devices):
                    continue
                for d in prefs.devices:
                    d.use = d.type==api
                    if d.use:
                        print('Using',api,d.name,flush=True)
                scene.cycles.device="GPU"
                return
            except (TypeError, RuntimeError):
                pass
    scene.cycles.device="CPU"
    scene.cycles.denoising_use_gpu=False


def render():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("set",choices=SETS)
    parser.add_argument("--shots",nargs="+",choices=PLATES)
    parser.add_argument("--frames",nargs="+",type=int,help="Indexes local to each plate. -1 = last.")
    parser.add_argument("--start",type=int,default=0)
    parser.add_argument("--stop",type=int,default=10000)
    parser.add_argument("--width",type=int,default=3840)
    parser.add_argument("--samples",type=int,default=32)
    parser.add_argument("--save",action="store_true")
    parser.add_argument("--build-only",action="store_true")
    parser.add_argument("--cpu",action="store_true")
    parser.add_argument("--force",action="store_true")
    parser.add_argument("--folder",default="plates")
    args=parser.parse_args()
    shots=args.shots or SETS[args.set]
    if not set(shots).issubset(SETS[args.set]):
        parser.error('Choose shots belonging to this set.')
    importlib.import_module("port" if args.set=='harbor' else args.set).build()
    scene=studio.scene
    folder=OUT/args.folder
    folder.mkdir(parents=True,exist_ok=True)
    if args.save:
        (OUT/"Blender").mkdir(exist_ok=True)
        studio.save(OUT/"Blender"/f"West Light - {args.set}.blend")
    if args.build_only:
        return
    device(scene,args.cpu)
    scene.cycles.samples=args.samples
    scene.render.resolution_x=args.width
    scene.render.resolution_y=args.width*9//16
    start=time.time()
    count=0
    for frame,(name,i,meta) in studio.tracking.items():
        if name not in shots or i<args.start or i>=args.stop:
            continue
        if args.frames and i not in args.frames and i-PLATES[name][1] not in args.frames:
            continue
        current=folder/name
        current.mkdir(exist_ok=True)
        final=current/f'{i:04}.png'
        if not args.force and final.exists() and (not meta or final.with_suffix(".json").exists()):
            with Image.open(final) as cached:
                if cached.size != (args.width, args.width * 9 // 16):
                    raise ValueError(f"Unexpected resolution in {final}. Use --force or a separate --folder.")
            continue
        scene.frame_set(frame)
        scene.render.filepath=str(current/f'{i:04}.partial.png')
        bpy.ops.render.render(write_still=True)
        if meta:
            final.with_suffix(".json").write_text(json.dumps(studio.project(frame)),encoding='utf8')
        Path(scene.render.filepath).replace(final)
        count+=1
        print("PLATE",name,i,f'{count} in {time.time()-start:.1f} s',flush=True)


if __name__ == "__main__":
    render()

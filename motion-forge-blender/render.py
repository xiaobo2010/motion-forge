import argparse
import hashlib
import json
from math import tau
from pathlib import Path
import sys
import bpy

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
sys.dont_write_bytecode = True
from studio.scene import compose
from studio.lighting import RIGS

CATALOG = json.loads((BASE / 'catalog.json').read_text(encoding='utf8'))
MODELS = {item['id']: item for item in CATALOG['models']}


def device(mode):
    cycles = bpy.context.scene.cycles
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for backend in (['OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'] if mode == 'AUTO' else [mode]):
        if backend == 'CPU':
            break
        try:
            prefs.compute_device_type = backend
        except TypeError:
            continue
        prefs.refresh_devices()
        cards = [d for d in prefs.devices if d.type == backend]
        if cards:
            for d in prefs.devices:
                d.use = d.type == backend
            cycles.device = 'GPU'
            return backend, [d.name for d in cards]
    if mode not in ('AUTO', 'CPU'):
        raise RuntimeError(f'Cycles device unavailable: {mode}')
    cycles.device = 'CPU'
    return 'CPU', ['CPU']


def configure(args):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.render.resolution_percentage = 100
    scene.render.resolution_x, scene.render.resolution_y = args.width, round(args.width*2/3)
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA' if args.transparent else 'RGB'
    scene.render.image_settings.color_depth = '16'
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.cycles.samples = args.samples
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    scene.cycles.max_bounces = 8
    scene.cycles.sample_clamp_indirect = 6
    scene.render.use_persistent_data = args.frames > 1
    return scene


def spin(scene, root, count):
    scene.frame_start, scene.frame_end = 1, count
    scene.render.fps = 24
    if count > 1:
        for frame, angle in [(1, 0), (count+1, tau)]:
            root.rotation_euler.z = angle
            root.keyframe_insert(data_path='rotation_euler', index=2, frame=frame)
        for key in root.animation_data.action.fcurves[0].keyframe_points:
            key.interpolation = 'LINEAR'
        scene.frame_set(1)


def main(argv, *, product=None):
    parser = argparse.ArgumentParser(prog='render.py')
    if product is None:
        parser.add_argument('--model', choices=MODELS, default='orrery')
    else:
        parser.set_defaults(model=product['id'])
    parser.add_argument('--light', choices=RIGS)
    parser.add_argument('--device', type=str.upper, choices=['AUTO','CPU','OPTIX','CUDA','HIP','METAL','ONEAPI'], default='AUTO')
    parser.add_argument('--width', type=int, default=1440)
    parser.add_argument('--samples', type=int, default=64)
    parser.add_argument('--frames', type=int, default=1)
    parser.add_argument('--strength', type=float, default=1.)
    parser.add_argument('--transparent', action='store_true')
    parser.add_argument('--blend', action='store_true')
    parser.add_argument('--out', required=True, type=Path)
    args = parser.parse_args(argv)
    if not (96 <= args.width <= 8192 and 1 <= args.samples <= 4096 and 1 <= args.frames <= 1440 and 0 < args.strength <= 10):
        parser.error('width 96..8192, samples 1..4096, frames 1..1440, strength (0,10]')
    model = MODELS[args.model] if product is None else product
    light = args.light or model['light']
    out = args.out.expanduser().absolute()
    if out.exists():
        parser.error('output already exists, choose a new directory')
    scene = configure(args)
    backend, devices = device(args.device)
    print('CYCLES:', backend, devices, flush=True)
    root = compose(model, light, args.transparent, args.strength)
    spin(scene, root, args.frames)
    if args.frames > 1:
        scene.camera.data.lens *= .9
    out.mkdir(parents=True, exist_ok=False)
    if args.blend:
        scene.render.filepath = '//renders/frame-'
        bpy.ops.wm.save_as_mainfile(filepath=str(out / 'scene.blend'), compress=True)
    scene.render.filepath = str(out / 'frame-')
    if bpy.ops.render.render(animation=True) != {'FINISHED'}:
        raise RuntimeError('Render cancelled')
    files = [out / f'frame-{i:04}.png' for i in range(1, args.frames+1)]
    if args.blend:
        files.append(out / 'scene.blend')
    report = {**vars(args), 'light': light, 'device': backend, 'hardware': devices,
              'blender': bpy.app.version_string, 'objects': len(root.children_recursive),
              'sha256': {f.name: hashlib.sha256(f.read_bytes()).hexdigest() for f in files}}
    del report['out']
    (out / 'report.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf8')
    print(f'RENDERED {args.model}/{light}: {len(files)} files')


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])

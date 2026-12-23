import argparse
import json
import subprocess
from pathlib import Path

base = Path(__file__).resolve().parent
catalog = json.loads((base / 'catalog.json').read_text(encoding='utf8'))
parser = argparse.ArgumentParser()
parser.add_argument('--out', required=True, type=Path)
parser.add_argument('--blender', default='blender')
parser.add_argument('--device', default='AUTO')
parser.add_argument('--model', choices=[m['id'] for m in catalog['models']])
args = parser.parse_args()
directory = args.out.absolute()
directory.mkdir(parents=True, exist_ok=False)
gallery = directory / 'gallery'
gallery.mkdir()
for model in catalog['models']:
    if args.model and args.model != model['id']:
        continue
    for rig in catalog['lights']:
        light = rig['id']
        key = model['id'] + '-' + light
        shot = directory / key
        subprocess.run([args.blender, '-b', '--factory-startup', '--python-exit-code', '1',
                        '-P', str(base / 'render.py'), '--', '--model', model['id'], '--light', light,
                        '--device', args.device, '--width', '1620', '--samples', '72', '--out', str(shot),
                        *(['--blend'] if light == model['light'] else [])], check=True)
        subprocess.run(['magick', str(shot / 'frame-0001.png'), '-resize', '1440x960', '-strip',
                        '-quality', '89', str(gallery / f'{key}.webp')], check=True)
print(gallery)

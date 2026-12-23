import sys
from pathlib import Path
from types import SimpleNamespace
import bpy

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.dont_write_bytecode = True
from render import configure, device
from models import camera as rangefinder, orrery, radio
from studio.lighting import light_rig, sweep
from studio.parts import cyl, finish, material
from studio.scene import camera


def podium(x, y, radius, height, stone, brass):
    cyl('Dais', (x, y, height/2), radius, height, stone, .025, segments=160)
    cyl('Inlay', (x, y, height-.065), radius+.003, .014, brass, .003, segments=160)
    return finish('Podium')


def build():
    sweep('nocturne')
    stone = material('Basalt', '#1a2737', .1, .42, bump=.33, scale=210)
    brass = material('Band', '#ffd796', .85, .29)
    for module, x, y, height, radius, angle in [
            (orrery, -.18, 1.02, .65, 1.22, .15),
            (radio, 1.98, -.56, .27, 1.41, -.36),
            (rangefinder, -2.07, -1.22, .36, 1.31, .42)]:
        podium(x, y, radius, height, stone, brass)
        product = module.build()
        product.location = (x, y, height)
        product.rotation_euler.z = angle
    light_rig('nocturne', (0, 0, 1.7), 1.16)
    camera((.2, -13.8, 5.9), (0, -.4, 1.86), 55, 11)


if __name__ == '__main__':
    out = Path(sys.argv[sys.argv.index('--')+1]).absolute()
    out.mkdir(parents=True, exist_ok=False)
    scene = configure(SimpleNamespace(width=1800, samples=64, transparent=False, frames=1))
    print('CYCLES:', device('AUTO'))
    build()
    scene.render.filepath = '//renders/frame-'
    bpy.ops.wm.save_as_mainfile(filepath=str(out / 'showroom.blend'), compress=True)
    scene.render.filepath = str(out / 'showroom.png')
    bpy.ops.render.render(write_still=True)

import sys
from pathlib import Path
from math import tau
import bpy

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
sys.dont_write_bytecode = True
from studio.scene import compose
from studio.lighting import RIGS
from render import CATALOG, MODELS, spin


def check_model(model):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.resolution_x, scene.render.resolution_y = 1440, 960
    root = compose(model, model['light'])
    bpy.context.view_layer.update()
    cam = scene.camera
    assert cam and root.parent is None
    assert root.location.length < 1e-6 and abs(root.rotation_euler.z) < 1e-6, 'center the turntable at the origin'
    items = list(root.children_recursive)
    assert len(items) >= (1 if 'build' in model else 11)
    assert all(obj.type in ('MESH', 'FONT') and obj.active_material for obj in items)
    assert all(obj.data.polygons for obj in items if obj.type == 'MESH')
    assert sum(obj.type == 'LIGHT' for obj in scene.objects) == len(RIGS[model['light']][3])
    deps = bpy.context.evaluated_depsgraph_get()
    vertices = []
    for obj in items:
        ev = obj.evaluated_get(deps)
        data = ev.to_mesh()
        if data.vertices:
            matrix = ev.matrix_world
            vertices.extend(matrix @ v.co for v in data.vertices)
        ev.to_mesh_clear()
    assert vertices, (model['id'], 'empty geometry')
    floor = min(v.z for v in vertices)
    assert abs(floor) < .001, (model['id'], 'floor', floor)
    view = cam.matrix_world.inverted()
    projection = cam.calc_matrix_camera(deps, x=1440, y=960) @ view
    still = 0
    for point in vertices:
        x, y, _, w = projection @ point.to_4d()
        assert cam.data.clip_start < w < cam.data.clip_end, (model['id'], 'depth', w)
        still = max(still, abs(x/w), abs(y/w))
    assert still > 0, (model['id'], 'empty projection')
    print(model['id'], 'still coverage', round(still, 3), 'lens for 80% coverage (mm)', round(cam.data.lens*.8/still, 1))
    assert .52 < still < .98, (model['id'], 'framing', still)
    for row in (projection[0], projection[1]):
        for sign in (-1, 1):
            plane = projection[3] - sign*.9*row
            radius = plane.xy.length
            assert all(plane.z*v.z + plane.w > radius*v.xy.length for v in vertices), (model['id'], 'turntable crop')
    spin(scene, root, 24)
    scene.frame_set(7)
    assert abs(root.rotation_euler.z-tau/4)<1e-5
    scene.frame_set(25)
    assert abs(root.rotation_euler.z-tau)<1e-5
    print('PASS', model['id'], len(items), 'parts,', len(vertices), 'vertices, occupied', round(still, 3))


def check_gallery():
    assert {l['id'] for l in CATALOG['lights']} == set(RIGS)
    seen = set()
    for model in MODELS.values():
        for light in RIGS:
            path = BASE / 'gallery' / f"{model['id']}-{light}.webp"
            image = bpy.data.images.load(str(path))
            assert tuple(image.size) == (1440, 960), path
            bpy.data.images.remove(image)
            data = path.read_bytes()
            assert data not in seen, path
            seen.add(data)
    print('PASS gallery', len(seen), 'WebP,', sum(map(len, seen)), 'bytes')


if __name__ == '__main__':
    for model in MODELS.values():
        check_model(model)
    from examples.product import PRODUCT
    check_model(PRODUCT)
    check_gallery()

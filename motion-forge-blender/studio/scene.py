import bpy
from mathutils import Vector
from importlib import import_module
from .lighting import light_rig, sweep


def camera(eye, target, lens, aperture=8):
    data = bpy.data.cameras.new('Product lens')
    cam = bpy.data.objects.new('Camera | Studio', data)
    bpy.context.collection.objects.link(cam)
    cam.location = eye
    aim = Vector(target)-Vector(eye)
    cam.rotation_euler = aim.to_track_quat('-Z', 'Y').to_euler()
    data.lens, data.sensor_width = lens, 36
    data.dof.use_dof = True
    data.dof.focus_distance = aim.length
    data.dof.aperture_fstop = aperture
    data.dof.aperture_blades = 9
    bpy.context.scene.camera = cam
    return cam


def compose(model, light, transparent=False, strength=1.):
    scene = bpy.context.scene
    build = model.get('build') or import_module('models.' + model['id']).build
    root = build()
    if not transparent:
        sweep(light)
    scene.render.film_transparent = transparent
    light_rig(light, model['target'], strength)
    camera(model['eye'], model['target'], model['lens'])
    return root

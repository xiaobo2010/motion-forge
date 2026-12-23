from math import cos, sin, pi
from mathutils import Vector
import bpy
from .parts import mesh, material, finish, rgb


RIGS = {
    'nocturne': ('#152438', '#a5c5ff', .18, [
        ('Key', (-3.8, -4.1, 6.2), '#ffe2b7', 700, 3.4, 4.6),
        ('Strip', (3.6, -1.7, 3.7), '#b0d9ff', 290, .72, 4.3),
        ('Rim', (1.2, 2.4, 5.5), '#74c2ff', 890, 4.0, 1.35),
        ('Kicker', (-4, .7, 2.6), '#ffb060', 185, .55, 3.4),
        ('Sweep', (-1, 2, 3), '#528ae8', 420, 2, 1.2, (-2, 6, 2))]),
    'daylight': ('#a9abae', '#fff9ee', .32, [
        ('Key', (-3.6, -3.2, 6.8), '#fff2e3', 640, 4.4, 4.8),
        ('Fill', (4.5, -2.1, 3.8), '#d7e6ff', 245, 2.0, 4.4),
        ('Hair', (1, 2.5, 5.7), '#ffffff', 540, 4.6, 1.1),
        ('Sweep', (0, 2.7, 4), '#edefff', 380, 4, 2, (-1, 6, 1))]),
    'ember': ('#65362b', '#ffcfb4', .17, [
        ('Key', (-3.3, -4.2, 4.9), '#ffefda', 480, 3.1, 3.8),
        ('Edge', (3.4, 1.8, 4.2), '#ffad55', 1070, 1.25, 3.6),
        ('Strip', (-3.6, 2.5, 4.1), '#ffa14e', 420, 1.4, 3.4),
        ('Fill', (1.9, -3.7, 2.4), '#b1cffc', 80, 1.2, 3.3),
        ('Sweep', (1, 2, 2), '#ff914e', 720, 2, 1, (-2, 6, 1.4))])
}


def area(name, loc, target, color, power, width, height):
    data = bpy.data.lights.new(name, 'AREA')
    data.shape, data.size, data.size_y = 'RECTANGLE', width, height
    data.energy, data.color = power, rgb(color)
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return obj


def light_rig(preset, target=(0, 0, 1.45), strength=1.):
    _, color, level, setup = RIGS[preset]
    world = bpy.data.worlds.new(preset)
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (*rgb(color), 1)
    bg.inputs[1].default_value = level*strength
    bpy.context.scene.world = world
    return [area(name, pos, aim[0] if aim else target, tint, power*strength, w, h)
            for name, pos, tint, power, w, h, *aim in setup]


def sweep(preset):
    mat = material('Seamless paper', RIGS[preset][0], rough=.64, bump=.035)
    curve = [(-18, 0)] + [(3+3*sin(i*pi/64), 3-3*cos(i*pi/64)) for i in range(33)] + [(6, 19)]
    vertices = [(x, y, z) for y, z in curve for x in (-20, 20)]
    faces = [(i, i+1, i+3, i+2) for i in range(0, len(vertices)-2, 2)]
    mesh('Cyclorama', (0, 0, 0), vertices, faces, mat, smooth=True)
    return finish('Set')

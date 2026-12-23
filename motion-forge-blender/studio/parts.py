import bpy
import bmesh
from math import cos, sin, tau
from mathutils import Vector


def rgb(hexcolor):
    def linear(v):
        return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = bytes.fromhex(hexcolor.removeprefix('#'))
    return tuple(linear(v / 255) for v in (r, g, b))


def material(name, hexcolor, metal=0., rough=.35, *, coat=0., bump=0., scale=120, transmission=0., emission=0.):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = (*rgb(hexcolor), 1)
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    p = nodes.get('Principled BSDF')
    for key, value in [('Base Color', mat.diffuse_color), ('Metallic', metal), ('Roughness', rough),
                       ('Coat Weight', coat), ('Coat Roughness', .14), ('Transmission Weight', transmission),
                       ('Emission Color', mat.diffuse_color), ('Emission Strength', emission)]:
        p.inputs[key].default_value = value
    if bump:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.location = (-720, 0)
        noise.inputs['Scale'].default_value = scale
        noise.inputs['Detail'].default_value = 3
        relief = nodes.new('ShaderNodeBump')
        relief.location = (-400, 0)
        relief.inputs['Strength'].default_value = bump
        relief.inputs['Distance'].default_value = .012
        link(noise.outputs['Fac'], relief.inputs['Height'])
        link(relief.outputs['Normal'], p.inputs['Normal'])
    return mat


_parts = []


def attach(name, data, loc, mat, rot=(0, 0, 0)):
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location, obj.rotation_euler = loc, rot
    if mat:
        data.materials.append(mat)
    _parts.append(obj)
    return obj


def finish(name):
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    root.empty_display_size = .18
    for obj in _parts:
        if not obj.parent:
            obj.parent = root
    _parts.clear()
    return root


def mesh(name, loc, verts, faces, mat, rot=(0, 0, 0), bevel=0., smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    if smooth or bevel:
        data.shade_smooth()
    obj = attach(name, data, loc, mat, rot)
    if bevel:
        mod = obj.modifiers.new('Edge roll', 'BEVEL')
        mod.width, mod.segments, mod.harden_normals = bevel, 5, True
        mod.limit_method = 'ANGLE'
        obj.modifiers.new('Face normals', 'WEIGHTED_NORMAL').keep_sharp = True
    return obj


def loft(name, loc, rows, mat, rot=(0, 0, 0), bevel=0., closed=False):
    n, m = len(rows[0]), len(rows)
    faces = []
    for j in range(m if closed else m - 1):
        a, b = n * j, n * ((j + 1) % m)
        for i in range(n):
            k = (i + 1) % n
            faces.append((a+i, a+k, b+k, b+i))
    if not closed:
        faces.extend([tuple(reversed(range(n))), tuple(range(n*(m-1), n*m))])
    obj = mesh(name, loc, [v for row in rows for v in row], faces, mat, rot, bevel, n > 4)
    if not closed and not bevel:
        for face in obj.data.polygons[-2:]:
            face.use_smooth = False
    return obj


def box(name, loc, size, mat, bevel=0., rot=(0, 0, 0)):
    x, y, z = (v/2 for v in size)
    rows = [[(-x, -y, h), (x, -y, h), (x, y, h), (-x, y, h)] for h in (-z, z)]
    return loft(name, loc, rows, mat, rot, bevel)


def turn(name, loc, profile, mat, rot=(0, 0, 0), bevel=0., segments=96, closed=False):
    circle = [(cos(i*tau/segments), sin(i*tau/segments)) for i in range(segments)]
    rows = [[(r*x, r*y, z) for x, y in circle] for r, z in profile]
    return loft(name, loc, rows, mat, rot, bevel, closed)


def cyl(name, loc, radius, depth, mat, bevel=0., rot=(0, 0, 0), segments=96):
    return turn(name, loc, [(radius, -depth/2), (radius, depth/2)], mat, rot, bevel, segments)


def torus(name, loc, radius, tube, mat, rot=(0, 0, 0)):
    profile = [(radius + tube*cos(tau*i/16), tube*sin(tau*i/16)) for i in range(16)]
    return turn(name, loc, profile, mat, rot, segments=144, closed=True)


def ball(name, loc, radius, mat):
    data = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=radius)
    bm.to_mesh(data)
    bm.free()
    data.shade_smooth()
    return attach(name, data, loc, mat)


def rod(name, start, end, radius, mat):
    a, b = Vector(start), Vector(end)
    axis = b - a
    return cyl(name, (a+b)/2, radius, axis.length, mat, radius*.12, axis.to_track_quat('Z', 'Y').to_euler(), 24)


def label(name, text, loc, size, mat, rot=(1.5707963267948966, 0, 0), depth=.001):
    font = bpy.data.curves.new(name, 'FONT')
    font.body, font.size, font.extrude = text, size, depth
    font.align_x, font.align_y = 'CENTER', 'CENTER'
    return attach(name, font, loc, mat, rot)

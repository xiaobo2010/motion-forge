from math import cos, sin, pi, tau, radians
from mathutils import Euler, Vector
from studio.parts import material, rgb, turn, cyl, torus, ball, rod, box, label, finish


def lapis():
    mat = material('Enamel | archipelago', '#0c4964', .45, .24, coat=.48)
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
    shader = nodes.get('Principled BSDF')
    noise = nodes.new('ShaderNodeTexNoise')
    noise.location = (-960, 40)
    for k, v in [('Scale', 3.5), ('Detail', 9), ('Roughness', .64), ('Distortion', .32)]:
        noise.inputs[k].default_value = v
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.location = (-690, 190)
    stops = ramp.color_ramp.elements
    stops.remove(stops[1])
    for i, (t, color) in enumerate([(.29, '#030f28'), (.51, '#075778'), (.544, '#219ca1'), (.55, '#ffde91'), (.575, '#aa672b'), (.7, '#fbe0a5')]):
        s = stops.new(t) if i else stops[0]
        s.position, s.color = t, (*rgb(color), 1)
    bump = nodes.new('ShaderNodeBump')
    bump.location = (-390, -140)
    bump.inputs['Strength'].default_value = .38
    bump.inputs['Distance'].default_value = .035
    link(noise.outputs['Fac'], ramp.inputs[0])
    link(ramp.outputs[0], shader.inputs['Base Color'])
    link(noise.outputs['Fac'], bump.inputs['Height'])
    link(bump.outputs[0], shader.inputs['Normal'])
    return mat


def build():
    gold = material('Champagne | milled', '#f5bf69', .93, .25, bump=.08)
    bronze = material('Oxidised brass', '#b36931', .85, .32, bump=.14)
    edge = material('Bright gold', '#ffe3a1', .94, .17)
    ink = material('Midnight lacquer', '#0b2232', .35, .28, coat=.36, bump=.045)
    ivory = material('Inlay', '#ffe3af', .48, .24)
    sun = material('Amber sun', '#ff982f', .6, .21, coat=.45, emission=.28)
    moon = material('Moonstone', '#dfd5c5', .21, .3, bump=.45, scale=24)
    base = [(1.06, 0), (1.09, .04), (1.09, .115), (.99, .15), (.96, .22), (.96, .29), (.91, .35), (.78, .37)]
    turn('Lacquer plinth', (0, 0, 0), base, ink, bevel=.018, segments=192)
    for z, r, h, mat in [(.048, 1.097, .032, bronze), (.138, 1.061, .022, edge), (.19, .999, .05, gold),
                          (.293, .964, .018, gold), (.358, .89, .054, bronze), (.39, .81, .022, gold), (.411, .718, .024, ink)]:
        cyl('Foot | trim', (0, 0, z), r, h, mat, .007, segments=160)
    for r in [.51, .54, .694]:
        torus('Dial line', (0, 0, .423), r, .005, gold)
    for i in range(72):
        t = i*tau/72
        box('Index', (.62*cos(t), .62*sin(t), .424), (.13 if i%6 == 0 else .062, .009, .006), ivory, rot=(0, 0, t))
    stem = [(.395, .421), (.39, .461), (.305, .49), (.27, .555), (.18, .61), (.16, .69), (.18, .74), (.11, .82), (.105, .99)]
    turn('Turned brass spindle', (0, 0, 0), stem, gold, bevel=.012)
    for z, r in [(.485, .32), (.55, .27), (.687, .17), (.735, .178), (.92, .13)]:
        torus('Spindle bead', (0, 0, z), r, .018, bronze)
    center = Vector((0, 0, 2.19))
    axis = Euler((.16, -.31, .04)).to_matrix()
    point = lambda z: center + axis @ Vector((0, 0, z))
    ball('Atlas', center, .69, lapis())
    for deg in range(-60, 61, 20):
        a = radians(deg)
        torus('Parallel', point(.69*sin(a)), .69*cos(a), .005 if deg else .013, gold, axis.to_euler())
    for i in range(6):
        rot = axis @ Euler((pi/2, 0, i*pi/6)).to_matrix()
        torus('Meridian', center, .69, .0045, gold, rot.to_euler())
    rod('Polar axis', point(-1.04), point(1.04), .031, bronze)
    for s in [-1, 1]:
        for a, r, h in [(.70, .12, .04), (.75, .072, .075), (.81, .068, .03), (.985, .083, .075)]:
            cyl('Polar joint', point(s*a), r, h, gold, .009, axis.to_euler())
        ball('Finial', point(s*1.048), .046, edge)
    normal = lambda angles: Euler(angles).to_matrix() @ Vector((0, 0, 1))
    def bearing(inner, outer, direction):
        start, end = center+direction*inner, center+direction*outer
        rod('Pivot pin', start, end, .021, bronze)
        for pos in (start, end):
            ball('Rivet', pos, .041, gold)
    reference = normal((pi/2, 0, .55))
    for radius, angles, width, mat in [(1., (pi/2+.16, -.31, .04), .066, gold),
                                       (1.24, (pi/2, 0, .55), .107, gold),
                                       (1.13, (1.13, -.32, -.66), .062, bronze),
                                       (1.445, (.27, -.29, -.21), .165, ink)]:
        profile = [(radius-.029, -width/2), (radius+.029, -width/2), (radius+.029, width/2), (radius-.029, width/2)]
        turn('Armillary band', center, profile, mat, angles, .008, 192, True)
        plane = Euler(angles).to_matrix()
        if radius != 1.24:
            hinge = reference.cross(normal(angles)).normalized()
            for sign in (-1, 1):
                bearing(1.24, radius, sign*hinge)
        for side in [-1, 1]:
            torus('Beaded edge', center+plane@Vector((0, 0, side*width/2)), radius+.022, .011, edge, angles)
        if mat == ink:
            for i in range(144):
                a = tau*i/144
                orient = plane @ Euler((0, 0, a)).to_matrix()
                pos = lambda z: center+orient@Vector((0, -radius-.03, z))
                box('Ecliptic graduation', pos(.047), (.012, .004, .043 if i%3 == 0 else .021), gold, rot=orient.to_euler())
                if not i%6:
                    label('Hour', f'{i//6:02}', pos(-.024), .092, ivory, (orient @ Euler((pi/2, 0, 0)).to_matrix()).to_euler())
                elif i%6 == 3:
                    ball('Pin', pos(-.024), .012, gold)
    for r, angles, a, size, mat in [(1.74, (-.21, .29, -.31), 3.72, .225, sun), (1.62, (.45, -.35, 0), .11, .145, moon)]:
        torus('Orbit', center, r, .017, gold, angles)
        bearing(1.445, r, normal((.27, -.29, -.21)).cross(normal(angles)).normalized())
        p = center + Euler(angles).to_matrix() @ Vector((r*cos(a), r*sin(a), 0))
        ball('Satellite', p, size, mat)
        torus('Satellite rim', p, size, .009, edge, angles)
    for z, r in [(3.46, .085), (3.53, .048)]:
        cyl('Crown', (0, 0, z), r, .086, gold, .012)
    ball('Crown tip', (0, 0, 3.60), .056, edge)
    return finish('Orrery')

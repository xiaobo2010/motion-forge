from math import cos, sin, tau
from os import environ
from pathlib import Path
import sys

if __name__ == '__main__':
    sys.path.insert(0, environ.get('MF_STUDIO', str(Path(__file__).resolve().parents[1])))
    sys.dont_write_bytecode = True

from studio.parts import finish, loft, material, torus


def build():
    glaze = material('Celadon', '#519790', rough=.24, coat=.46, bump=.045, scale=210)
    gold = material('Gold leaf', '#f5c071', metal=.92, rough=.23)
    profile = [(.46, 0, 0), (.48, .04, 0), (.48, .10, 0), (.64, .25, .012),
               (.82, .54, .031), (.87, .86, .034), (.81, 1.14, .03), (.61, 1.43, .016),
               (.35, 1.64, .004), (.28, 1.78, 0), (.28, 1.98, 0), (.32, 2.06, 0),
               (.32, 2.09, 0), (.26, 2.09, 0), (.23, 1.98, 0), (.23, 1.72, 0),
               (.53, 1.40, 0), (.72, 1.10, 0), (.77, .86, 0), (.72, .54, 0), (.42, .18, 0)]
    body = profile[2:10]
    for _ in range(3):
        body = [body[0], *(tuple(x*(1-t)+y*t for x, y in zip(a, b))
                            for a, b in zip(body, body[1:]) for t in (.25, .75)), body[-1]]
    profile[2:10] = body
    angles = [tau*i/288 for i in range(288)]
    rows = []
    for radius, z, depth in profile:
        radii = (radius + depth*cos(24*a) for a in angles)
        rows.append([(r*cos(a), r*sin(a), z) for r, a in zip(radii, angles)])
    loft('Fluted ceramic', (0, 0, 0), rows, glaze)
    for name, radius, z in [('Foot', .48, .065), ('Lip', .32, 2.077)]:
        torus(name, (0, 0, z), radius, .009, gold)
    return finish('Vessel')


PRODUCT = dict(id='vessel', build=build, light='daylight', eye=(3, -8, 3.6), target=(0, 0, 1.04), lens=80)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    if args == ['--check']:
        from check import check_model
        check_model(PRODUCT)
    else:
        from render import main
        main(args, product=PRODUCT)

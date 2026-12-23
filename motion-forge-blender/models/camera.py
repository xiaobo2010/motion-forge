import math


def build():
    import bpy
    from studio.parts import ball, box, cyl, finish, label, material, rod, torus, turn

    mats = {}

    def tune_bsdf(m, **values):
        p = m.node_tree.nodes.get('Principled BSDF') if m and m.use_nodes else None
        if not p:
            return
        for k, v in values.items():
            inp = p.inputs.get(k)
            if inp is not None:
                inp.default_value = v

    def mat(key, hexcolor, metal=0.0, rough=0.35, coat=0.0, bump=0.0, scale=120, transmission=0.0, emission=0.0):
        name = 'cam_' + key
        if name not in mats:
            mats[name] = material(
                name,
                hexcolor,
                metal=metal,
                rough=rough,
                coat=coat,
                bump=bump,
                scale=scale,
                transmission=transmission,
                emission=emission,
            )
        return mats[name]

    m_silver = mat('silver', '#d2d6da', metal=0.92, rough=0.22, coat=0.15, bump=0.08, scale=240)
    m_chrome = mat('chrome', '#e6eaee', metal=0.98, rough=0.10, coat=0.30)
    m_dark_metal = mat('dark_metal', '#1e2024', metal=0.85, rough=0.32, bump=0.10, scale=200)
    m_black_barrel = mat('black_barrel', '#16181c', metal=0.88, rough=0.26, coat=0.12, bump=0.14, scale=260)
    m_leather = mat('leather', '#1b1b1d', metal=0.0, rough=0.72, bump=0.88, scale=190)
    m_rubber = mat('rubber', '#19191b', metal=0.0, rough=0.82, bump=0.45, scale=220)
    m_cavity = mat('cavity', '#0c0c0e', metal=0.0, rough=0.92)
    m_iris = mat('iris', '#24272c', metal=0.70, rough=0.38)
    m_brass = mat('brass', '#c49e4f', metal=0.95, rough=0.20, coat=0.15)
    m_red = mat('red_enamel', '#be2622', metal=0.0, rough=0.15, coat=0.95)
    def make_coated_lens_shader(m, transmit_tint, refl_tint, refl_rough=0.018, fmin=0.006, fmax=0.44, power=3.0):
        if not m or not m.use_nodes:
            return
        nt = m.node_tree
        nodes, links = nt.nodes, nt.links
        nodes.clear()
        out = nodes.new('ShaderNodeOutputMaterial')
        out.location = (680, 0)
        lp = nodes.new('ShaderNodeLightPath')
        lp.location = (120, 300)
        geom = nodes.new('ShaderNodeNewGeometry')
        geom.location = (-620, 120)
        tr_cam = nodes.new('ShaderNodeBsdfTransparent')
        tr_cam.location = (-120, 120)
        tr_cam.inputs['Color'].default_value = transmit_tint
        tr_shd = nodes.new('ShaderNodeBsdfTransparent')
        tr_shd.location = (120, 120)
        tr_shd.inputs['Color'].default_value = (0.98, 0.99, 1.0, 1.0)
        gloss = nodes.new('ShaderNodeBsdfGlossy')
        gloss.location = (-120, -100)
        gloss.inputs['Color'].default_value = refl_tint
        gloss.inputs['Roughness'].default_value = refl_rough
        lw = nodes.new('ShaderNodeLayerWeight')
        lw.location = (-620, -180)
        lw.inputs['Blend'].default_value = 0.50
        pw = nodes.new('ShaderNodeMath')
        pw.operation = 'POWER'
        pw.location = (-400, -180)
        pw.inputs[1].default_value = power
        ramp = nodes.new('ShaderNodeMapRange')
        ramp.location = (-200, -320)
        ramp.clamp = True
        ramp.inputs['From Min'].default_value = 0.0
        ramp.inputs['From Max'].default_value = 1.0
        ramp.inputs['To Min'].default_value = fmin
        ramp.inputs['To Max'].default_value = fmax
        inv_bf = nodes.new('ShaderNodeMath')
        inv_bf.operation = 'SUBTRACT'
        inv_bf.location = (-400, 120)
        inv_bf.inputs[0].default_value = 1.0
        fac_mul = nodes.new('ShaderNodeMath')
        fac_mul.operation = 'MULTIPLY'
        fac_mul.location = (40, -240)
        mix_opt = nodes.new('ShaderNodeMixShader')
        mix_opt.location = (240, -40)
        mix_shd = nodes.new('ShaderNodeMixShader')
        mix_shd.location = (460, 60)
        links.new(lw.outputs['Facing'], pw.inputs[0])
        links.new(pw.outputs['Value'], ramp.inputs['Value'])
        links.new(geom.outputs['Backfacing'], inv_bf.inputs[1])
        links.new(ramp.outputs['Result'], fac_mul.inputs[0])
        links.new(inv_bf.outputs['Value'], fac_mul.inputs[1])
        links.new(fac_mul.outputs['Value'], mix_opt.inputs['Fac'])
        links.new(tr_cam.outputs['BSDF'], mix_opt.inputs[1])
        links.new(gloss.outputs['BSDF'], mix_opt.inputs[2])
        links.new(lp.outputs['Is Shadow Ray'], mix_shd.inputs['Fac'])
        links.new(mix_opt.outputs['Shader'], mix_shd.inputs[1])
        links.new(tr_shd.outputs['BSDF'], mix_shd.inputs[2])
        links.new(mix_shd.outputs['Shader'], out.inputs['Surface'])

    m_glass_clear = mat('glass_clear', '#c8dfee', metal=0.0, rough=0.008, coat=1.0, transmission=0.96)
    m_glass_dark = mat('glass_dark', '#a0bae2', metal=0.0, rough=0.012, coat=1.0, transmission=0.92)
    m_glass_vf = mat('glass_vf', '#101820', metal=0.0, rough=0.02, coat=1.0, transmission=0.45)
    m_glass_bright = mat('glass_bright', '#dde6ec', metal=0.0, rough=0.18, coat=0.90, transmission=0.62)
    m_glass_amber = mat('glass_amber', '#d99a26', metal=0.0, rough=0.05, coat=0.95, transmission=0.65)
    m_enamel_black = mat('enamel_black', '#141517', metal=0.0, rough=0.14, coat=0.90)
    m_bezel_black = mat('bezel_black', '#090b0e', metal=0.18, rough=0.42, coat=0.10, bump=0.05, scale=280)
    m_coating_accent = mat('coating_accent', '#14587e', metal=0.86, rough=0.18, coat=0.90)
    m_text_silver = mat('text_silver', '#f8fafc', metal=0.05, rough=0.25)
    m_text_dark = mat('text_dark', '#17181b', metal=0.0, rough=0.55)
    m_orange = mat('orange_accent', '#df581d', metal=0.0, rough=0.25, emission=0.30)

    make_coated_lens_shader(
        m_glass_clear,
        transmit_tint=(0.86, 0.92, 0.98, 1.0),
        refl_tint=(0.40, 0.60, 1.0, 1.0),
        refl_rough=0.020,
        fmin=0.008,
        fmax=0.44,
        power=3.0,
    )
    make_coated_lens_shader(
        m_glass_dark,
        transmit_tint=(0.84, 0.88, 0.96, 1.0),
        refl_tint=(0.56, 0.38, 1.0, 1.0),
        refl_rough=0.024,
        fmin=0.006,
        fmax=0.22,
        power=3.2,
    )
    tune_bsdf(
        m_coating_accent,
        **{
            'Coat Roughness': 0.05,
            'Coat Tint': (0.36, 0.76, 1.0, 1.0),
            'Thin Film Thickness': 450.0,
            'Thin Film IOR': 1.38,
        },
    )
    tune_bsdf(m_cavity, **{'Base Color': (0.001, 0.003, 0.008, 1.0), 'Roughness': 0.35, 'Metallic': 0.12, 'Coat Weight': 0.18, 'Coat Roughness': 0.22})
    tune_bsdf(m_iris, **{'Base Color': (0.048, 0.058, 0.072, 1.0), 'Metallic': 0.90, 'Roughness': 0.20})

    pi = math.pi
    half_pi = pi * 0.5

    def add_screw_front(name, x, y, z, r=0.016, depth=0.008):
        cyl(name + '_h', (x, y, z), r, depth, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=20)
        box(name + '_s', (x, y - depth * 0.5 - 0.001, z), (r * 1.45, 0.0025, r * 0.28), m_dark_metal, bevel=0.0)

    def add_screw_top(name, x, y, z, r=0.015, depth=0.006):
        cyl(name + '_h', (x, y, z), r, depth, m_chrome, bevel=0.002, segments=20)
        box(name + '_s', (x, y, z + depth * 0.5 + 0.001), (r * 1.45, r * 0.28, 0.0025), m_dark_metal, bevel=0.0)

    def add_bezel_frame(prefix, cx, cy, cz, w, h, border, depth, m_frame):
        box(prefix + '_t', (cx, cy, cz + (h + border) * 0.5), (w + border * 2.0, depth, border), m_frame, bevel=0.004)
        box(prefix + '_b', (cx, cy, cz - (h + border) * 0.5), (w + border * 2.0, depth, border), m_frame, bevel=0.004)
        box(prefix + '_l', (cx - (w + border) * 0.5, cy, cz), (border, depth, h), m_frame, bevel=0.004)
        box(prefix + '_r', (cx + (w + border) * 0.5, cy, cz), (border, depth, h), m_frame, bevel=0.004)

    for i, (fx, fy) in enumerate(((-0.84, -0.15), (0.84, -0.15), (-0.84, 0.15), (0.84, 0.15))):
        cyl(f'cam_foot_{i}', (fx, fy, 0.010), 0.054, 0.020, m_rubber, bevel=0.005, segments=32)

    box('cam_base_plate', (0.0, 0.0, 0.080), (2.12, 0.540, 0.120), m_silver, bevel=0.028)
    box('cam_base_lip', (0.0, 0.0, 0.146), (2.132, 0.550, 0.014), m_chrome, bevel=0.005)
    box('cam_core', (0.0, 0.0, 0.580), (2.06, 0.504, 0.856), m_dark_metal, bevel=0.024)
    box('cam_top_lip', (0.0, 0.0, 1.014), (2.132, 0.550, 0.014), m_chrome, bevel=0.005)
    box('cam_top_plate', (0.0, 0.0, 1.155), (2.12, 0.540, 0.270), m_silver, bevel=0.036)

    box('cam_leather_fl', (-0.695, -0.264, 0.580), (0.640, 0.024, 0.842), m_leather, bevel=0.009)
    box('cam_leather_fr', (0.695, -0.264, 0.580), (0.640, 0.024, 0.842), m_leather, bevel=0.009)
    box('cam_leather_fc', (0.0, -0.261, 0.580), (0.740, 0.018, 0.842), m_leather, bevel=0.006)
    box('cam_leather_back', (0.0, 0.264, 0.580), (2.030, 0.024, 0.842), m_leather, bevel=0.009)
    box('cam_leather_side_l', (-1.046, 0.0, 0.580), (0.028, 0.486, 0.842), m_leather, bevel=0.010)
    box('cam_leather_side_r', (1.046, 0.0, 0.580), (0.028, 0.486, 0.842), m_leather, bevel=0.010)

    for i, (cx, cy) in enumerate(((-1.032, -0.258), (1.032, -0.258), (-1.032, 0.258), (1.032, 0.258))):
        cyl(f'cam_corner_{i}', (cx, cy, 0.580), 0.020, 0.854, m_chrome, bevel=0.003, segments=24)

    box('cam_trim_ft', (0.0, -0.2775, 1.003), (2.04, 0.005, 0.006), m_chrome, bevel=0.001)
    box('cam_trim_fb', (0.0, -0.2775, 0.157), (2.04, 0.005, 0.006), m_chrome, bevel=0.001)
    box('cam_trim_bt', (0.0, 0.2775, 1.003), (2.04, 0.005, 0.006), m_chrome, bevel=0.001)
    box('cam_trim_bb', (0.0, 0.2775, 0.157), (2.04, 0.005, 0.006), m_chrome, bevel=0.001)
    box('cam_trim_sl', (-1.0615, 0.0, 0.580), (0.004, 0.006, 0.840), m_chrome, bevel=0.0)
    box('cam_trim_sr', (1.0615, 0.0, 0.580), (0.004, 0.006, 0.840), m_chrome, bevel=0.0)

    box('cam_base_seam', (0.0, 0.271, 0.095), (1.92, 0.004, 0.006), m_dark_metal, bevel=0.0)
    add_screw_front('cam_fscr_tl', -0.96, -0.279, 0.94, r=0.015, depth=0.006)
    add_screw_front('cam_fscr_tr', 0.96, -0.279, 0.94, r=0.015, depth=0.006)
    add_screw_front('cam_fscr_bl', -0.96, -0.279, 0.22, r=0.015, depth=0.006)
    add_screw_front('cam_fscr_br', 0.96, -0.279, 0.22, r=0.015, depth=0.006)
    cyl('cam_fscr_mid_l', (-0.42, -0.278, 0.22), 0.014, 0.006, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=18)
    cyl('cam_fscr_mid_r', (0.42, -0.278, 0.22), 0.014, 0.006, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=18)

    lz = 0.585

    cyl('cam_mount_base', (0.0, -0.285, lz), 0.365, 0.030, m_dark_metal, bevel=0.005, rot=(half_pi, 0.0, 0.0))
    cyl('cam_mount_flange', (0.0, -0.312, lz), 0.345, 0.028, m_chrome, bevel=0.006, rot=(half_pi, 0.0, 0.0))
    for i in range(3):
        ang = i * (2.0 * pi / 3.0) + 0.52
        box(
            f'cam_mount_lug_{i}',
            (0.352 * math.sin(ang), -0.312, lz + 0.352 * math.cos(ang)),
            (0.056, 0.018, 0.022),
            m_chrome,
            bevel=0.003,
            rot=(0.0, ang, 0.0),
        )
    ball('cam_mount_red_dot', (0.0, -0.329, lz + 0.318), 0.014, m_red)
    ball('cam_mount_blk_dot', (0.145, -0.328, lz + 0.283), 0.011, m_enamel_black)
    cyl('cam_lens_rel_ring', (-0.425, -0.280, 0.43), 0.044, 0.014, m_dark_metal, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=32)
    cyl('cam_lens_rel_btn', (-0.425, -0.292, 0.43), 0.031, 0.020, m_chrome, bevel=0.005, rot=(half_pi, 0.0, 0.0), segments=32)

    cyl('cam_barrel_rear', (0.0, -0.358, lz), 0.315, 0.068, m_black_barrel, bevel=0.005, rot=(half_pi, 0.0, 0.0))
    box('cam_focus_index_mark', (0.0, -0.376, lz + 0.319), (0.014, 0.028, 0.008), m_orange, bevel=0.001)
    for i in range(12):
        ang = -1.1 + i * 0.2
        box(
            f'cam_flange_tick_{i}',
            (0.320 * math.sin(ang), -0.344, lz + 0.320 * math.cos(ang)),
            (0.008, 0.016, 0.006),
            m_chrome,
            bevel=0.001,
            rot=(0.0, ang, 0.0),
        )

    cyl('cam_focus_ring', (0.0, -0.444, lz), 0.308, 0.104, m_silver, bevel=0.006, rot=(half_pi, 0.0, 0.0))
    for i in range(56):
        ang = i * (2.0 * pi / 56.0)
        box(
            f'cam_focus_knurl_{i}',
            (0.311 * math.sin(ang), -0.422, lz + 0.311 * math.cos(ang)),
            (0.010, 0.044, 0.008),
            m_chrome,
            bevel=0.002,
            rot=(0.0, ang, 0.0),
        )

    dist_labels = ('0.8', '1', '1.5', '2', '3', '5', '10', 'INF')
    for i, txt in enumerate(dist_labels):
        ang = -0.98 + i * 0.28
        label(
            f'cam_dist_{i}',
            txt,
            (0.3115 * math.sin(ang), -0.474, lz + 0.3115 * math.cos(ang)),
            0.026,
            m_text_dark,
            rot=(0.0, ang, 0.0),
            depth=0.0012,
        )

    cyl('cam_dof_collar', (0.0, -0.506, lz), 0.296, 0.022, m_chrome, bevel=0.003, rot=(half_pi, 0.0, 0.0))
    for i in range(7):
        ang = -0.54 + i * 0.18
        box(
            f'cam_dof_tick_{i}',
            (0.298 * math.sin(ang), -0.506, lz + 0.298 * math.cos(ang)),
            (0.006, 0.016, 0.004),
            m_red if i == 3 else m_text_dark,
            bevel=0.0,
            rot=(0.0, ang, 0.0),
        )

    cyl('cam_ring_gap', (0.0, -0.525, lz), 0.278, 0.018, m_black_barrel, bevel=0.002, rot=(half_pi, 0.0, 0.0))
    cyl('cam_aperture_ring', (0.0, -0.578, lz), 0.288, 0.088, m_silver, bevel=0.006, rot=(half_pi, 0.0, 0.0))
    for i in range(28):
        ang = i * (2.0 * pi / 28.0)
        box(
            f'cam_ap_rib_{i}',
            (0.291 * math.sin(ang), -0.556, lz + 0.291 * math.cos(ang)),
            (0.016, 0.036, 0.008),
            m_chrome,
            bevel=0.002,
            rot=(0.0, ang, 0.0),
        )

    ap_labels = ('2', '2.8', '4', '5.6', '8', '11', '16')
    for i, txt in enumerate(ap_labels):
        ang = -0.84 + i * 0.28
        label(
            f'cam_ap_txt_{i}',
            txt,
            (0.2915 * math.sin(ang), -0.598, lz + 0.2915 * math.cos(ang)),
            0.025,
            m_text_dark,
            rot=(0.0, ang, 0.0),
            depth=0.0012,
        )
        ball(
            f'cam_ap_dot_{i}',
            (0.290 * math.sin(ang), -0.580, lz + 0.290 * math.cos(ang)),
            0.005,
            m_red if i == 0 else m_text_dark,
        )

    tab_ang = 2.40
    box(
        'cam_ap_tab',
        (0.312 * math.sin(tab_ang), -0.558, lz + 0.312 * math.cos(tab_ang)),
        (0.032, 0.044, 0.056),
        m_chrome,
        bevel=0.006,
        rot=(0.0, tab_ang, 0.0),
    )

    cyl('cam_inner_cavity', (0.0, -0.630, lz), 0.205, 0.016, m_cavity, bevel=0.0, rot=(half_pi, 0.0, 0.0))

    baffle_prof = [
        (0.220, 0.000),
        (0.220, 0.090),
        (0.189, 0.090),
        (0.189, 0.068),
        (0.172, 0.066),
        (0.172, 0.046),
        (0.152, 0.044),
        (0.152, 0.036),
        (0.184, 0.036),
        (0.184, 0.016),
        (0.158, 0.014),
        (0.158, 0.000),
    ]
    turn('cam_inner_baffle', (0.0, -0.638, lz), baffle_prof, m_bezel_black, rot=(half_pi, 0.0, 0.0), segments=96, closed=True)

    for i in range(7):
        ang = i * (2.0 * pi / 7.0)
        bx = 0.123 * math.sin(ang + 0.28)
        bz = lz + 0.123 * math.cos(ang + 0.28)
        box(
            f'cam_iris_blade_{i}',
            (bx, -0.656 - i * 0.0015, bz),
            (0.175, 0.003, 0.110),
            m_iris,
            bevel=0.0012,
            rot=(0.0, ang, 0.0),
        )

    iris_trim_prof = [
        (0.172, 0.000),
        (0.172, 0.008),
        (0.148, 0.008),
        (0.144, 0.004),
        (0.146, 0.000),
    ]
    turn('cam_iris_trim', (0.0, -0.674, lz), iris_trim_prof, m_black_barrel, rot=(half_pi, 0.0, 0.0), segments=96, closed=True)

    rear_prof = []
    for k in range(10):
        t = k / 9.0
        r = 0.004 + (0.168 - 0.004) * t
        rear_prof.append((r, 0.002 + 0.003 * (t * t)))
    rear_prof.append((0.168, 0.011))
    for k in range(11, -1, -1):
        t = k / 11.0
        r = 0.004 + (0.168 - 0.004) * t
        rear_prof.append((r, 0.011 + 0.011 * (1.0 - t * t)))
    turn('cam_lens_rear_glass', (0.0, -0.684, lz), rear_prof, m_glass_dark, rot=(half_pi, 0.0, 0.0), segments=96, closed=False)

    coat_prof = [
        (0.186, 0.000),
        (0.186, 0.011),
        (0.163, 0.011),
        (0.159, 0.006),
        (0.162, 0.000),
    ]
    turn('cam_coating_ring', (0.0, -0.701, lz), coat_prof, m_coating_accent, rot=(half_pi, 0.0, 0.0), segments=96, closed=True)

    front_prof = []
    r_outer = 0.187
    for k in range(10):
        t = k / 9.0
        r = 0.004 + (r_outer - 0.004) * t
        front_prof.append((r, 0.000 + 0.006 * (t * t)))
    front_prof.append((r_outer, 0.010))
    for k in range(17, -1, -1):
        t = k / 17.0
        r = 0.004 + (r_outer - 0.004) * t
        u = math.sqrt(max(0.0, 1.0 - (t * 0.90) ** 2)) - math.sqrt(1.0 - 0.90 ** 2)
        u_max = 1.0 - math.sqrt(1.0 - 0.90 ** 2)
        front_prof.append((r, 0.010 + 0.036 * (u / u_max)))
    turn('cam_lens_front_glass', (0.0, -0.710, lz), front_prof, m_glass_clear, rot=(half_pi, 0.0, 0.0), segments=96, closed=False)

    for i, ty in enumerate((-0.644, -0.674, -0.704)):
        torus(f'cam_front_barrel_t_{i}', (0.0, ty, lz), 0.244, 0.024, m_black_barrel, rot=(half_pi, 0.0, 0.0))
    for i, ty in enumerate((-0.722, -0.731, -0.740)):
        torus(f'cam_filter_thread_{i}', (0.0, ty, lz), 0.240, 0.005, m_dark_metal, rot=(half_pi, 0.0, 0.0))
    for i in range(12):
        ang = i * (2.0 * pi / 12.0)
        box(
            f'cam_barrel_notch_{i}',
            (0.266 * math.sin(ang), -0.686, lz + 0.266 * math.cos(ang)),
            (0.014, 0.032, 0.006),
            m_dark_metal,
            bevel=0.001,
            rot=(0.0, ang, 0.0),
        )

    torus('cam_front_bezel_chrome', (0.0, -0.742, lz), 0.242, 0.020, m_chrome, rot=(half_pi, 0.0, 0.0))
    bezel_in_prof = [
        (0.228, 0.000),
        (0.228, 0.020),
        (0.225, 0.025),
        (0.193, 0.025),
        (0.190, 0.022),
        (0.190, 0.000),
    ]
    turn('cam_front_bezel_inner', (0.0, -0.728, lz), bezel_in_prof, m_bezel_black, rot=(half_pi, 0.0, 0.0), segments=96, closed=True)
    ret_prof = [
        (0.193, 0.000),
        (0.193, 0.008),
        (0.188, 0.008),
        (0.186, 0.004),
        (0.186, 0.000),
    ]
    turn('cam_front_retaining_ring', (0.0, -0.730, lz), ret_prof, m_black_barrel, rot=(half_pi, 0.0, 0.0), segments=96, closed=True)

    label('cam_lens_txt_top', 'MF 35mm', (0.0, -0.755, lz + 0.209), 0.021, m_text_silver, rot=(half_pi, 0.0, 0.0), depth=0.0012)
    label('cam_lens_txt_bot', '1:2 / 35', (0.0, -0.755, lz - 0.209), 0.021, m_text_silver, rot=(half_pi, 0.0, 0.0), depth=0.0012)
    label('cam_lens_txt_serial', 'No.1968042', (0.0, -0.666, lz + 0.270), 0.018, m_text_silver, rot=(0.0, 0.0, 0.0), depth=0.0012)

    cyl('cam_rewind_washer', (-0.78, 0.0, 1.296), 0.175, 0.014, m_chrome, bevel=0.003)
    cyl('cam_rewind_drum', (-0.78, 0.0, 1.348), 0.145, 0.092, m_silver, bevel=0.008)
    for i in range(28):
        ang = i * (2.0 * pi / 28.0)
        box(
            f'cam_rewind_knurl_{i}',
            (-0.78 + 0.148 * math.cos(ang), 0.148 * math.sin(ang), 1.348),
            (0.008, 0.010, 0.072),
            m_chrome,
            bevel=0.002,
            rot=(0.0, 0.0, ang),
        )
    cyl('cam_rewind_cap', (-0.78, 0.0, 1.397), 0.118, 0.012, m_dark_metal, bevel=0.003)
    cyl('cam_rewind_hinge', (-0.69, 0.0, 1.408), 0.024, 0.020, m_chrome, bevel=0.003, segments=24)
    rod('cam_rewind_arm', (-0.69, 0.0, 1.410), (-0.89, 0.02, 1.410), 0.014, m_chrome)
    cyl('cam_rewind_knob', (-0.89, 0.02, 1.442), 0.028, 0.068, m_chrome, bevel=0.006, segments=32)
    ball('cam_rewind_knob_tip', (-0.89, 0.02, 1.476), 0.024, m_chrome)
    ball('cam_rewind_dot', (-0.78, -0.118, 1.404), 0.009, m_orange)

    box('cam_shoe_base', (-0.18, 0.02, 1.300), (0.290, 0.270, 0.020), m_chrome, bevel=0.004)
    box('cam_shoe_pad', (-0.18, 0.02, 1.312), (0.170, 0.240, 0.008), m_enamel_black, bevel=0.002)
    cyl('cam_shoe_pin', (-0.18, 0.02, 1.318), 0.022, 0.008, m_brass, bevel=0.002, segments=24)
    box('cam_shoe_wall_l', (-0.305, 0.02, 1.326), (0.024, 0.260, 0.036), m_chrome, bevel=0.003)
    box('cam_shoe_lip_l', (-0.285, 0.02, 1.346), (0.064, 0.260, 0.014), m_chrome, bevel=0.003)
    box('cam_shoe_wall_r', (-0.055, 0.02, 1.326), (0.024, 0.260, 0.036), m_chrome, bevel=0.003)
    box('cam_shoe_lip_r', (-0.075, 0.02, 1.346), (0.064, 0.260, 0.014), m_chrome, bevel=0.003)
    box('cam_shoe_spring_l', (-0.270, 0.02, 1.318), (0.014, 0.160, 0.005), m_silver, bevel=0.001)
    box('cam_shoe_spring_r', (-0.090, 0.02, 1.318), (0.014, 0.160, 0.005), m_silver, bevel=0.001)
    add_screw_top('cam_shoe_scr_l', -0.22, -0.06, 1.314, r=0.011, depth=0.005)
    add_screw_top('cam_shoe_scr_r', -0.14, -0.06, 1.314, r=0.011, depth=0.005)

    label('cam_top_brand', 'RANGEFINDER', (-0.18, -0.185, 1.2915), 0.034, m_text_dark, rot=(0.0, 0.0, 0.0), depth=0.0012)
    label('cam_front_model', 'MF-35', (-0.59, -0.2725, 1.158), 0.044, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.0014)

    cyl('cam_pc_port_ring', (-0.86, -0.274, 1.158), 0.034, 0.016, m_chrome, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=28)
    cyl('cam_pc_port_ins', (-0.86, -0.281, 1.158), 0.020, 0.006, m_enamel_black, bevel=0.0, rot=(half_pi, 0.0, 0.0), segments=20)
    cyl('cam_pc_port_pin', (-0.86, -0.284, 1.158), 0.009, 0.006, m_brass, bevel=0.001, rot=(half_pi, 0.0, 0.0), segments=16)

    cyl('cam_rf_bezel', (-0.25, -0.274, 1.158), 0.072, 0.020, m_chrome, bevel=0.005, rot=(half_pi, 0.0, 0.0), segments=48)
    cyl('cam_rf_dark', (-0.25, -0.276, 1.158), 0.056, 0.016, m_cavity, bevel=0.0, rot=(half_pi, 0.0, 0.0), segments=36)
    cyl('cam_rf_glass', (-0.25, -0.283, 1.158), 0.055, 0.006, m_glass_vf, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=36)
    torus('cam_rf_inner_ring', (-0.25, -0.286, 1.158), 0.052, 0.004, m_chrome, rot=(half_pi, 0.0, 0.0))

    add_bezel_frame('cam_illum_bezel', 0.08, -0.276, 1.158, 0.240, 0.132, 0.018, 0.022, m_chrome)
    box('cam_illum_back', (0.08, -0.272, 1.158), (0.238, 0.008, 0.130), m_cavity, bevel=0.0)
    for i in range(7):
        lx_bar = -0.02 + i * 0.033
        box(f'cam_illum_louver_{i}', (lx_bar, -0.277, 1.158), (0.008, 0.004, 0.124), m_silver, bevel=0.0)
    box('cam_illum_glass', (0.08, -0.282, 1.158), (0.236, 0.006, 0.128), m_glass_bright, bevel=0.002)

    add_bezel_frame('cam_vf_bezel', 0.58, -0.276, 1.158, 0.310, 0.156, 0.020, 0.024, m_chrome)
    box('cam_vf_back', (0.58, -0.272, 1.158), (0.308, 0.008, 0.154), m_cavity, bevel=0.0)
    box('cam_vf_frame_inner', (0.58, -0.277, 1.158), (0.250, 0.003, 0.112), m_silver, bevel=0.0)
    box('cam_vf_cavity_inner', (0.58, -0.279, 1.158), (0.238, 0.003, 0.100), m_cavity, bevel=0.0)
    box('cam_vf_glass', (0.58, -0.283, 1.158), (0.304, 0.006, 0.150), m_glass_vf, bevel=0.002)

    cyl('cam_eyepiece_ring', (0.58, 0.282, 1.158), 0.102, 0.026, m_chrome, bevel=0.006, rot=(half_pi, 0.0, 0.0), segments=48)
    cyl('cam_eyepiece_cup', (0.58, 0.298, 1.158), 0.094, 0.020, m_rubber, bevel=0.006, rot=(half_pi, 0.0, 0.0), segments=48)
    cyl('cam_eyepiece_glass', (0.58, 0.304, 1.158), 0.068, 0.008, m_glass_vf, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=36)

    cyl('cam_dial_washer', (0.28, 0.02, 1.296), 0.182, 0.014, m_chrome, bevel=0.003)
    cyl('cam_dial_body', (0.28, 0.02, 1.342), 0.168, 0.080, m_silver, bevel=0.008)
    for i in range(32):
        ang = i * (2.0 * pi / 32.0)
        box(
            f'cam_dial_knurl_{i}',
            (0.28 + 0.171 * math.cos(ang), 0.02 + 0.171 * math.sin(ang), 1.338),
            (0.008, 0.010, 0.062),
            m_chrome,
            bevel=0.002,
            rot=(0.0, 0.0, ang),
        )
    cyl('cam_dial_face', (0.28, 0.02, 1.383), 0.148, 0.008, m_enamel_black, bevel=0.002)
    speeds = ('1', '2', '4', '8', '15', '30', '60', '125', '250', '500')
    for i, spd in enumerate(speeds):
        ang = half_pi - i * (2.0 * pi / len(speeds))
        sx = 0.28 + 0.106 * math.cos(ang)
        sy = 0.02 + 0.106 * math.sin(ang)
        label(
            f'cam_spd_{i}',
            spd,
            (sx, sy, 1.3885),
            0.024,
            m_orange if spd == '60' else m_text_silver,
            rot=(0.0, 0.0, 0.0),
            depth=0.001,
        )
        ball(
            f'cam_spd_dot_{i}',
            (0.28 + 0.136 * math.cos(ang), 0.02 + 0.136 * math.sin(ang), 1.388),
            0.0045,
            m_orange if spd == '60' else m_text_silver,
        )
    cyl('cam_dial_cap', (0.28, 0.02, 1.392), 0.034, 0.010, m_chrome, bevel=0.003, segments=32)
    box('cam_dial_cap_slot', (0.28, 0.02, 1.398), (0.048, 0.007, 0.003), m_dark_metal, bevel=0.0)
    box('cam_dial_index', (0.28, -0.194, 1.293), (0.016, 0.032, 0.005), m_orange, bevel=0.001)

    cyl('cam_shutter_collar', (0.68, -0.04, 1.320), 0.108, 0.062, m_chrome, bevel=0.008, segments=48)
    cyl('cam_shutter_spacer', (0.68, -0.04, 1.353), 0.072, 0.008, m_enamel_black, bevel=0.001, segments=36)
    cyl('cam_shutter_neck', (0.68, -0.04, 1.368), 0.046, 0.030, m_silver, bevel=0.004, segments=32)
    cyl('cam_shutter_btn', (0.68, -0.04, 1.388), 0.060, 0.018, m_red, bevel=0.007, segments=40)
    cyl('cam_shutter_hole', (0.68, -0.04, 1.398), 0.018, 0.005, m_cavity, bevel=0.0, segments=20)

    cyl('cam_adv_washer', (0.84, 0.04, 1.300), 0.088, 0.020, m_chrome, bevel=0.004, segments=48)
    cyl('cam_adv_spindle', (0.84, 0.04, 1.334), 0.058, 0.068, m_chrome, bevel=0.006, segments=40)
    cyl('cam_adv_cap', (0.84, 0.04, 1.372), 0.044, 0.012, m_enamel_black, bevel=0.003, segments=32)
    box('cam_adv_cap_slot', (0.84, 0.04, 1.379), (0.056, 0.007, 0.003), m_chrome, bevel=0.0)
    p0 = (0.84, 0.04, 1.356)
    p1 = (0.96, 0.14, 1.356)
    p2 = (1.06, 0.28, 1.352)
    p3 = (1.01, 0.37, 1.348)
    rod('cam_adv_arm_0', p0, p1, 0.019, m_chrome)
    rod('cam_adv_arm_1', p1, p2, 0.018, m_chrome)
    rod('cam_adv_arm_2', p2, p3, 0.016, m_chrome)
    ball('cam_adv_joint_0', p1, 0.021, m_chrome)
    ball('cam_adv_joint_1', p2, 0.020, m_chrome)
    box('cam_adv_tip', (1.00, 0.385, 1.348), (0.115, 0.052, 0.032), m_rubber, bevel=0.012, rot=(0.0, 0.0, -0.45))
    cyl('cam_adv_stop', (0.95, 0.16, 1.318), 0.014, 0.056, m_chrome, bevel=0.003, segments=20)

    cyl('cam_cnt_ring', (0.86, -0.155, 1.293), 0.054, 0.008, m_chrome, bevel=0.002, segments=32)
    cyl('cam_cnt_face', (0.86, -0.155, 1.298), 0.042, 0.004, m_enamel_black, bevel=0.0, segments=24)
    label('cam_cnt_txt', '36', (0.86, -0.155, 1.3015), 0.028, m_text_silver, rot=(0.0, 0.0, 0.0), depth=0.001)

    box('cam_badge_plate', (-0.76, -0.279, 0.80), (0.176, 0.010, 0.092), m_chrome, bevel=0.005)
    box('cam_badge_inlay', (-0.76, -0.285, 0.80), (0.152, 0.005, 0.068), m_enamel_black, bevel=0.002)
    label('cam_badge_txt', 'MF', (-0.76, -0.289, 0.80), 0.044, m_text_silver, rot=(half_pi, 0.0, 0.0), depth=0.0012)

    cyl('cam_aux_ring', (-0.54, -0.278, 0.80), 0.048, 0.014, m_chrome, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=32)
    cyl('cam_aux_glass', (-0.54, -0.284, 0.80), 0.036, 0.008, m_glass_amber, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=28)
    cyl('cam_sync_stud', (-0.76, -0.279, 0.34), 0.024, 0.016, m_brass, bevel=0.004, rot=(half_pi, 0.0, 0.0), segments=24)

    for i in range(6):
        box(f'cam_grip_l_{i}', (-0.98, -0.2775, 0.42 + i * 0.062), (0.042, 0.005, 0.012), m_chrome, bevel=0.001)
        box(f'cam_grip_r_{i}', (0.98, -0.2775, 0.42 + i * 0.062), (0.042, 0.005, 0.012), m_chrome, bevel=0.001)

    cyl('cam_timer_boss', (0.62, -0.292, 0.56), 0.054, 0.036, m_chrome, bevel=0.006, rot=(half_pi, 0.0, 0.0), segments=36)
    cyl('cam_timer_cap', (0.62, -0.312, 0.56), 0.040, 0.010, m_silver, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=28)
    box('cam_timer_arm', (0.62, -0.310, 0.45), (0.034, 0.016, 0.210), m_chrome, bevel=0.005)
    cyl('cam_timer_knob', (0.62, -0.318, 0.34), 0.028, 0.024, m_rubber, bevel=0.005, rot=(half_pi, 0.0, 0.0), segments=28)
    cyl('cam_timer_scr', (0.62, -0.319, 0.56), 0.014, 0.006, m_dark_metal, bevel=0.001, rot=(half_pi, 0.0, 0.0), segments=18)

    cyl('cam_prev_pivot', (0.46, -0.284, 0.78), 0.028, 0.018, m_chrome, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=24)
    box('cam_prev_lever', (0.46, -0.295, 0.72), (0.022, 0.014, 0.112), m_chrome, bevel=0.004, rot=(0.0, -0.18, 0.0))

    for side_tag, sx in (('l', -1.0), ('r', 1.0)):
        bx = sx * 1.060
        cyl(f'cam_lug_boss_{side_tag}', (bx + sx * 0.026, -0.02, 0.88), 0.056, 0.054, m_chrome, bevel=0.006, rot=(0.0, half_pi, 0.0), segments=32)
        cyl(f'cam_lug_post_{side_tag}', (bx + sx * 0.068, -0.02, 0.88), 0.032, 0.044, m_chrome, bevel=0.005, rot=(0.0, half_pi, 0.0), segments=24)
        rx = bx + sx * 0.092
        t0 = (rx, -0.02, 0.90)
        t1 = (rx + sx * 0.062, -0.088, 0.77)
        t2 = (rx + sx * 0.062, 0.048, 0.77)
        rod(f'cam_dring_a_{side_tag}', t0, t1, 0.012, m_chrome)
        rod(f'cam_dring_b_{side_tag}', t1, t2, 0.012, m_chrome)
        rod(f'cam_dring_c_{side_tag}', t2, t0, 0.012, m_chrome)
        ball(f'cam_dring_j0_{side_tag}', t0, 0.013, m_chrome)
        ball(f'cam_dring_j1_{side_tag}', t1, 0.013, m_chrome)
        ball(f'cam_dring_j2_{side_tag}', t2, 0.013, m_chrome)

    for i, hz in enumerate((0.36, 0.80)):
        cyl(f'cam_hinge_{i}', (-1.035, 0.268, hz), 0.016, 0.090, m_chrome, bevel=0.003, segments=20)
    add_bezel_frame('cam_memo_frame', 0.0, 0.281, 0.56, 0.58, 0.44, 0.020, 0.012, m_chrome)
    box('cam_memo_card', (0.0, 0.278, 0.56), (0.56, 0.004, 0.42), m_dark_metal, bevel=0.0)

    cyl('cam_tripod_outer', (0.20, 0.0, 0.019), 0.086, 0.008, m_chrome, bevel=0.002, segments=36)
    cyl('cam_tripod_well', (0.20, 0.0, 0.016), 0.064, 0.006, m_cavity, bevel=0.0, segments=32)
    torus('cam_tripod_thread', (0.20, 0.0, 0.016), 0.052, 0.006, m_brass)
    cyl('cam_base_latch', (-0.72, 0.0, 0.018), 0.098, 0.012, m_chrome, bevel=0.003, segments=40)
    box('cam_base_latch_bar', (-0.72, 0.0, 0.011), (0.145, 0.024, 0.012), m_silver, bevel=0.003)
    for i, bx in enumerate((-0.34, 0.56)):
        cyl(f'cam_bscr_{i}', (bx, 0.0, 0.019), 0.018, 0.006, m_chrome, bevel=0.002, segments=20)
        box(f'cam_bscr_slot_{i}', (bx, 0.0, 0.0155), (0.026, 0.005, 0.0025), m_dark_metal, bevel=0.0)

    for i, rx in enumerate((-0.92, -0.46, 0.0, 0.46, 0.92)):
        cyl(f'cam_rivet_t_{i}', (rx, 0.273, 1.08), 0.011, 0.006, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=16)
        cyl(f'cam_rivet_b_{i}', (rx, 0.273, 0.09), 0.011, 0.006, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=16)

    for i, rx in enumerate((-0.82, -0.52, 0.22, 0.52, 0.82)):
        add_screw_top(f'cam_tscr_{i}', rx, 0.19, 1.292, r=0.012, depth=0.005)

    return finish('Camera')

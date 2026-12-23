import math


def build():
    from studio.parts import ball, box, cyl, finish, label, material, rod, torus

    mats = {}

    def mat(key, hexcolor, metal=0.0, rough=0.35, coat=0.0, bump=0.0, scale=120, transmission=0.0, emission=0.0):
        name = 'rad_' + key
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

    m_cream = mat('cream', '#e9dcc2', metal=0.0, rough=0.36, coat=0.45, bump=0.06, scale=160)
    m_cream_gloss = mat('cream_gloss', '#efe4cc', metal=0.0, rough=0.20, coat=0.85)
    m_orange = mat('orange', '#ef6a1a', metal=0.0, rough=0.15, coat=1.0)
    m_orange_deep = mat('orange_deep', '#d95212', metal=0.0, rough=0.18, coat=0.90)
    m_chrome = mat('chrome', '#e5e9ed', metal=0.98, rough=0.10, coat=0.30)
    m_brushed = mat('brushed', '#c8cdd2', metal=0.90, rough=0.24, coat=0.15, bump=0.08, scale=240)
    m_espresso = mat('espresso', '#3b2a20', metal=0.0, rough=0.22, coat=0.78)
    m_espresso_matte = mat('espresso_matte', '#33241c', metal=0.0, rough=0.58, bump=0.55, scale=200)
    m_rubber = mat('rubber', '#1a1919', metal=0.0, rough=0.82, bump=0.40, scale=200)
    m_cavity = mat('cavity', '#171615', metal=0.0, rough=0.90)
    m_cloth = mat('cloth', '#2a2320', metal=0.0, rough=0.88, bump=1.0, scale=260)
    m_dial_face = mat('dial_face', '#f4e7c8', metal=0.0, rough=0.38, emission=0.10)
    m_needle = mat('needle', '#e03a1a', metal=0.0, rough=0.20, coat=0.70, emission=0.35)
    m_jewel = mat('jewel', '#f0341e', metal=0.0, rough=0.12, coat=1.0, transmission=0.35, emission=0.65)
    m_glass = mat('glass', '#e8f0f2', metal=0.0, rough=0.02, coat=0.65, transmission=0.92)
    m_dark_enamel = mat('dark_enamel', '#1b1817', metal=0.0, rough=0.18, coat=0.85)
    m_text_dark = mat('text_dark', '#1f1c19', metal=0.0, rough=0.55)
    m_text_light = mat('text_light', '#f0ebe0', metal=0.15, rough=0.35)

    pi = math.pi
    half_pi = pi * 0.5

    def add_frame(prefix, cx, cy, cz, w, h, border, depth, m_frame):
        box(prefix + '_t', (cx, cy, cz + (h + border) * 0.5), (w + border * 2.0, depth, border), m_frame, bevel=0.005)
        box(prefix + '_b', (cx, cy, cz - (h + border) * 0.5), (w + border * 2.0, depth, border), m_frame, bevel=0.005)
        box(prefix + '_l', (cx - (w + border) * 0.5, cy, cz), (border, depth, h), m_frame, bevel=0.005)
        box(prefix + '_r', (cx + (w + border) * 0.5, cy, cz), (border, depth, h), m_frame, bevel=0.005)

    def add_screw_front(name, x, y, z, r=0.015, depth=0.007):
        cyl(name + '_h', (x, y, z), r, depth, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=20)
        box(name + '_s', (x, y - depth * 0.5 - 0.001, z), (r * 1.4, 0.0025, r * 0.28), m_cavity, bevel=0.0)

    for i, (fx, fy) in enumerate(((-0.90, -0.15), (0.90, -0.15), (-0.90, 0.15), (0.90, 0.15))):
        cyl(f'rad_foot_{i}', (fx, fy, 0.036), 0.068, 0.072, m_rubber, bevel=0.012, segments=32)
        cyl(f'rad_foot_ring_{i}', (fx, fy, 0.071), 0.078, 0.010, m_chrome, bevel=0.003, segments=32)

    box('rad_shell_rear', (0.0, 0.050, 0.762), (2.30, 0.460, 1.380), m_cream, bevel=0.120)
    box('rad_band_orange', (0.0, -0.135, 0.762), (2.328, 0.092, 1.404), m_orange, bevel=0.090)
    box('rad_front_fascia', (0.0, -0.220, 0.762), (2.24, 0.100, 1.320), m_cream_gloss, bevel=0.070)

    box('rad_trim_waist_t', (0.0, -0.178, 1.466), (2.16, 0.014, 0.012), m_chrome, bevel=0.003)
    box('rad_trim_waist_b', (0.0, -0.178, 0.058), (2.16, 0.014, 0.012), m_chrome, bevel=0.003)
    box('rad_trim_waist_l', (-1.168, -0.178, 0.762), (0.014, 0.014, 1.24), m_chrome, bevel=0.003)
    box('rad_trim_waist_r', (1.168, -0.178, 0.762), (0.014, 0.014, 1.24), m_chrome, bevel=0.003)
    box('rad_trim_rear_t', (0.0, 0.080, 1.454), (2.06, 0.012, 0.010), m_chrome, bevel=0.003)
    box('rad_trim_rear_b', (0.0, 0.080, 0.070), (2.06, 0.012, 0.010), m_chrome, bevel=0.003)
    box('rad_front_divider', (0.185, -0.282, 0.762), (0.018, 0.024, 1.14), m_chrome, bevel=0.004)
    box('rad_front_bottom_bar', (0.0, -0.272, 0.118), (2.06, 0.010, 0.018), m_orange_deep, bevel=0.003)

    gx, gz = -0.43, 0.762
    box('rad_spk_cavity', (gx, -0.272, gz), (1.12, 0.012, 1.02), m_cavity, bevel=0.008)
    box('rad_spk_cloth', (gx, -0.279, gz), (1.06, 0.008, 0.96), m_cloth, bevel=0.004)
    torus('rad_spk_cone_outer', (gx, -0.283, gz), 0.36, 0.010, m_cavity, rot=(half_pi, 0.0, 0.0))
    torus('rad_spk_cone_inner', (gx, -0.284, gz), 0.18, 0.008, m_cavity, rot=(half_pi, 0.0, 0.0))

    for i in range(18):
        vx = gx - 0.46 + i * (0.92 / 17.0)
        box(f'rad_spk_vbar_{i}', (vx, -0.286, gz), (0.008, 0.006, 0.94), m_cavity, bevel=0.0)

    for i in range(27):
        sz = gz - 0.468 + i * 0.036
        slat_mat = m_orange if i in (0, 1) else m_cream_gloss
        box(f'rad_spk_slat_{i}', (gx, -0.298, sz), (1.04, 0.018, 0.019), slat_mat, bevel=0.004)

    add_frame('rad_spk_frame', gx, -0.294, gz, 1.06, 0.96, 0.036, 0.056, m_chrome)
    for i, (rx, rz) in enumerate(((gx - 0.548, gz + 0.498), (gx + 0.548, gz + 0.498), (gx - 0.548, gz - 0.498), (gx + 0.548, gz - 0.498))):
        cyl(f'rad_spk_rivet_{i}', (rx, -0.323, rz), 0.012, 0.008, m_brushed, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=18)

    box('rad_spk_mid_stripe', (gx, -0.308, gz), (1.04, 0.010, 0.032), m_chrome, bevel=0.004)
    cyl('rad_badge_shadow', (gx, -0.308, gz), 0.145, 0.012, m_cavity, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=48)
    torus('rad_badge_ring_out', (gx, -0.314, gz), 0.132, 0.012, m_chrome, rot=(half_pi, 0.0, 0.0))
    cyl('rad_badge_disc', (gx, -0.313, gz), 0.118, 0.012, m_orange, bevel=0.004, rot=(half_pi, 0.0, 0.0), segments=48)
    torus('rad_badge_ring_in', (gx, -0.320, gz), 0.088, 0.007, m_chrome, rot=(half_pi, 0.0, 0.0))
    box('rad_badge_star_h', (gx, -0.321, gz), (0.140, 0.006, 0.016), m_chrome, bevel=0.002)
    box('rad_badge_star_v', (gx, -0.321, gz), (0.016, 0.006, 0.140), m_chrome, bevel=0.002)
    ball('rad_badge_star_c', (gx, -0.323, gz), 0.018, m_chrome)

    dx, dz = 0.63, 1.10
    box('rad_dial_back', (dx, -0.273, dz), (0.74, 0.010, 0.36), m_dial_face, bevel=0.004)
    box('rad_dial_line_t', (dx + 0.03, -0.2795, 1.190), (0.60, 0.002, 0.004), m_text_dark, bevel=0.0)
    box('rad_dial_line_m', (dx, -0.2795, 1.100), (0.70, 0.003, 0.006), m_orange_deep, bevel=0.0)
    box('rad_dial_line_b', (dx + 0.03, -0.2795, 1.005), (0.60, 0.002, 0.004), m_text_dark, bevel=0.0)

    label('rad_lbl_fm', 'FM', (0.305, -0.280, 1.190), 0.036, m_orange_deep, rot=(half_pi, 0.0, 0.0), depth=0.001)
    fm_nums = ('88', '92', '96', '100', '104', '108')
    for i, txt in enumerate(fm_nums):
        tx = 0.39 + i * 0.112
        label(f'rad_fm_num_{i}', txt, (tx, -0.280, 1.228), 0.028, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.001)
        box(f'rad_fm_maj_{i}', (tx, -0.280, 1.174), (0.005, 0.002, 0.032), m_text_dark, bevel=0.0)
        if i < len(fm_nums) - 1:
            for j in range(1, 5):
                mx = tx + j * (0.112 / 5.0)
                box(f'rad_fm_min_{i}_{j}', (mx, -0.280, 1.178), (0.003, 0.002, 0.018), m_text_dark, bevel=0.0)

    label('rad_lbl_am', 'AM', (0.305, -0.280, 1.015), 0.036, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.001)
    am_nums = ('530', '600', '700', '800', '1000', '1200', '1400', '1600')
    for i, txt in enumerate(am_nums):
        tx = 0.39 + i * 0.080
        label(f'rad_am_num_{i}', txt, (tx, -0.280, 1.045), 0.021, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.001)
        box(f'rad_am_maj_{i}', (tx, -0.280, 0.992), (0.005, 0.002, 0.028), m_text_dark, bevel=0.0)
        if i < len(am_nums) - 1:
            for j in range(1, 4):
                mx = tx + j * (0.080 / 4.0)
                box(f'rad_am_min_{i}_{j}', (mx, -0.280, 0.996), (0.003, 0.002, 0.016), m_text_dark, bevel=0.0)

    rod('rad_needle_rail', (0.28, -0.283, dz), (0.98, -0.283, dz), 0.004, m_chrome)
    box('rad_needle_blade', (0.655, -0.288, dz), (0.012, 0.006, 0.305), m_needle, bevel=0.001)
    cyl('rad_needle_top', (0.655, -0.288, dz + 0.156), 0.012, 0.010, m_needle, bevel=0.003, rot=(half_pi, 0.0, 0.0), segments=20)
    box('rad_needle_shoe', (0.655, -0.288, dz - 0.154), (0.024, 0.010, 0.018), m_chrome, bevel=0.003)

    box('rad_dial_glass', (dx, -0.296, dz), (0.74, 0.006, 0.36), m_glass, bevel=0.002)
    add_frame('rad_dial_frame', dx, -0.294, dz, 0.74, 0.36, 0.028, 0.048, m_chrome)
    for i, (rx, rz) in enumerate(((dx - 0.384, dz + 0.194), (dx + 0.384, dz + 0.194), (dx - 0.384, dz - 0.194), (dx + 0.384, dz - 0.194))):
        cyl(f'rad_dial_scr_{i}', (rx, -0.319, rz), 0.010, 0.006, m_brushed, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=16)

    box('rad_brand_plate', (dx, -0.276, 0.805), (0.58, 0.012, 0.088), m_chrome, bevel=0.006)
    box('rad_brand_inlay', (dx, -0.282, 0.805), (0.54, 0.006, 0.068), m_dark_enamel, bevel=0.002)
    label('rad_brand_txt', 'SONORA', (dx, -0.2865, 0.805), 0.044, m_text_light, rot=(half_pi, 0.0, 0.0), depth=0.0014)
    label('rad_brand_sub', 'SOLID STATE   FM / AM', (dx, -0.272, 0.725), 0.022, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.001)

    knob_specs = (
        ('vol', 0.43, 'VOLUME', 2.15),
        ('tun', 0.83, 'TUNING', 0.65),
    )
    kz = 0.50
    for tag, kx, txt, ind_ang in knob_specs:
        cyl(f'rad_knob_base_{tag}', (kx, -0.278, kz), 0.160, 0.016, m_chrome, bevel=0.004, rot=(half_pi, 0.0, 0.0), segments=64)
        cyl(f'rad_knob_body_{tag}', (kx, -0.326, kz), 0.138, 0.084, m_espresso, bevel=0.010, rot=(half_pi, 0.0, 0.0), segments=64)
        for i in range(40):
            ang = i * (2.0 * pi / 40.0)
            box(
                f'rad_knob_rib_{tag}_{i}',
                (kx + 0.140 * math.sin(ang), -0.326, kz + 0.140 * math.cos(ang)),
                (0.009, 0.062, 0.008),
                m_espresso_matte,
                bevel=0.002,
                rot=(0.0, ang, 0.0),
            )
        cyl(f'rad_knob_cap_{tag}', (kx, -0.371, kz), 0.112, 0.014, m_chrome, bevel=0.005, rot=(half_pi, 0.0, 0.0), segments=48)
        cyl(f'rad_knob_dot_{tag}', (kx, -0.379, kz), 0.022, 0.006, m_orange, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=24)
        box(
            f'rad_knob_ind_{tag}',
            (kx + 0.062 * math.sin(ind_ang), -0.380, kz + 0.062 * math.cos(ind_ang)),
            (0.014, 0.006, 0.068),
            m_orange,
            bevel=0.002,
            rot=(0.0, ind_ang, 0.0),
        )
        for i in range(9):
            ang = -2.2 + i * 0.55
            ball(
                f'rad_knob_tick_{tag}_{i}',
                (kx + 0.180 * math.sin(ang), -0.273, kz + 0.180 * math.cos(ang)),
                0.006,
                m_orange_deep if i in (0, 8) else m_text_dark,
            )
        label(f'rad_knob_lbl_{tag}', txt, (kx, -0.272, 0.312), 0.025, m_text_dark, rot=(half_pi, 0.0, 0.0), depth=0.001)

    add_frame('rad_key_tray', 0.63, -0.278, 0.205, 0.56, 0.072, 0.016, 0.024, m_chrome)
    box('rad_key_back', (0.63, -0.272, 0.205), (0.55, 0.008, 0.070), m_cavity, bevel=0.0)
    keys = (
        ('fm', 0.45, 'FM', m_orange),
        ('am', 0.63, 'AM', m_cream_gloss),
        ('off', 0.81, 'OFF', m_cream_gloss),
    )
    for tag, kx, txt, kmat in keys:
        box(f'rad_key_{tag}', (kx, -0.296, 0.205), (0.156, 0.044, 0.058), kmat, bevel=0.009, rot=(0.16, 0.0, 0.0))
        label(
            f'rad_key_lbl_{tag}',
            txt,
            (kx, -0.320, 0.201),
            0.024,
            m_text_light if tag == 'fm' else m_text_dark,
            rot=(half_pi + 0.16, 0.0, 0.0),
            depth=0.001,
        )

    cyl('rad_jewel_bezel', (0.98, -0.277, 0.285), 0.026, 0.016, m_chrome, bevel=0.004, rot=(half_pi, 0.0, 0.0), segments=28)
    ball('rad_jewel_dome', (0.98, -0.284, 0.285), 0.017, m_jewel)

    for side_tag, sx in (('l', -1.0), ('r', 1.0)):
        px = sx * 0.78
        cyl(f'rad_hnd_base_{side_tag}', (px, 0.02, 1.462), 0.092, 0.020, m_chrome, bevel=0.005, segments=48)
        cyl(f'rad_hnd_scr1_{side_tag}', (px - 0.056, 0.02, 1.474), 0.012, 0.006, m_brushed, bevel=0.002, segments=16)
        cyl(f'rad_hnd_scr2_{side_tag}', (px + 0.056, 0.02, 1.474), 0.012, 0.006, m_brushed, bevel=0.002, segments=16)
        box(f'rad_hnd_yoke_{side_tag}', (px, 0.02, 1.525), (0.072, 0.068, 0.116), m_chrome, bevel=0.014)
        cyl(f'rad_hnd_bolt_{side_tag}', (px, 0.02, 1.570), 0.026, 0.088, m_brushed, bevel=0.005, rot=(0.0, half_pi, 0.0), segments=24)

    hpts = (
        (-0.78, 0.02, 1.57),
        (-0.72, 0.02, 1.77),
        (-0.56, 0.02, 1.92),
        (-0.32, 0.02, 1.97),
        (0.32, 0.02, 1.97),
        (0.56, 0.02, 1.92),
        (0.72, 0.02, 1.77),
        (0.78, 0.02, 1.57),
    )
    for i in range(len(hpts) - 1):
        rod(f'rad_hnd_rod_{i}', hpts[i], hpts[i + 1], 0.036, m_chrome)
    for i in range(1, len(hpts) - 1):
        ball(f'rad_hnd_joint_{i}', hpts[i], 0.037, m_chrome)

    cyl('rad_hnd_grip', (0.0, 0.02, 1.97), 0.050, 0.68, m_espresso_matte, bevel=0.014, rot=(0.0, half_pi, 0.0), segments=48)
    for i in range(9):
        gx_r = -0.26 + i * 0.065
        torus(f'rad_hnd_grip_ring_{i}', (gx_r, 0.02, 1.97), 0.050, 0.0045, m_espresso, rot=(0.0, half_pi, 0.0))
    torus('rad_hnd_ferrule_l', (-0.345, 0.02, 1.97), 0.046, 0.010, m_chrome, rot=(0.0, half_pi, 0.0))
    torus('rad_hnd_ferrule_r', (0.345, 0.02, 1.97), 0.046, 0.010, m_chrome, rot=(0.0, half_pi, 0.0))

    cyl('rad_ant_base', (0.96, 0.12, 1.472), 0.056, 0.040, m_chrome, bevel=0.008, segments=36)
    ball('rad_ant_pivot', (0.96, 0.12, 1.500), 0.028, m_chrome)
    ax0, ay0, az0 = 0.96, 0.12, 1.50
    dux, duy, duz = 0.419, 0.180, 0.890
    segs = ((0.00, 0.24, 0.017), (0.22, 0.46, 0.014), (0.44, 0.66, 0.011), (0.64, 0.86, 0.008))
    for i, (d0, d1, sr) in enumerate(segs):
        s_pt = (ax0 + dux * d0, ay0 + duy * d0, az0 + duz * d0)
        e_pt = (ax0 + dux * d1, ay0 + duy * d1, az0 + duz * d1)
        rod(f'rad_ant_seg_{i}', s_pt, e_pt, sr, m_chrome)
        if i > 0:
            ball(f'rad_ant_collar_{i}', s_pt, sr + 0.004, m_brushed)
    tip_pt = (ax0 + dux * 0.86, ay0 + duy * 0.86, az0 + duz * 0.86)
    ball('rad_ant_tip', tip_pt, 0.024, m_chrome)

    for i in range(6):
        vx = -0.34 + i * 0.136
        box(f'rad_top_vent_{i}', (vx, 0.12, 1.453), (0.088, 0.024, 0.006), m_cavity, bevel=0.002)
    for i, (sx, sy) in enumerate(((-0.56, 0.13), (0.56, 0.13), (-0.98, -0.02), (0.98, -0.02))):
        cyl(f'rad_top_scr_{i}', (sx, sy, 1.455), 0.014, 0.006, m_chrome, bevel=0.002, segments=20)

    for side_tag, sx in (('l', -1.0), ('r', 1.0)):
        bx = sx * 1.150
        cyl(f'rad_strap_base_{side_tag}', (bx + sx * 0.012, 0.02, 1.24), 0.050, 0.024, m_chrome, bevel=0.004, rot=(0.0, half_pi, 0.0), segments=32)
        cyl(f'rad_strap_stem_{side_tag}', (bx + sx * 0.036, 0.02, 1.24), 0.024, 0.036, m_brushed, bevel=0.003, rot=(0.0, half_pi, 0.0), segments=24)
        cyl(f'rad_strap_cap_{side_tag}', (bx + sx * 0.056, 0.02, 1.24), 0.038, 0.016, m_chrome, bevel=0.005, rot=(0.0, half_pi, 0.0), segments=28)
        torus(f'rad_strap_ring_{side_tag}', (bx + sx * 0.044, 0.02, 1.19), 0.042, 0.008, m_chrome, rot=(0.0, half_pi, 0.0))

    cyl('rad_aux_bezel', (1.156, -0.02, 0.36), 0.038, 0.016, m_chrome, bevel=0.004, rot=(0.0, half_pi, 0.0), segments=28)
    cyl('rad_aux_hole', (1.164, -0.02, 0.36), 0.020, 0.006, m_cavity, bevel=0.0, rot=(0.0, half_pi, 0.0), segments=20)
    label('rad_aux_lbl', 'AUX', (1.160, -0.02, 0.425), 0.026, m_text_dark, rot=(half_pi, 0.0, half_pi), depth=0.001)

    for i, pz in enumerate((0.26, 0.56, 0.96, 1.26)):
        cyl(f'rad_side_scr_l_{i}', (-1.156, 0.16, pz), 0.012, 0.006, m_chrome, bevel=0.002, rot=(0.0, half_pi, 0.0), segments=16)
        cyl(f'rad_side_scr_r_{i}', (1.156, 0.16, pz), 0.012, 0.006, m_chrome, bevel=0.002, rot=(0.0, half_pi, 0.0), segments=16)

    box('rad_back_plate', (0.0, 0.284, 0.762), (2.04, 0.016, 1.16), m_cream, bevel=0.024)
    box('rad_batt_lid', (0.52, 0.293, 0.46), (0.80, 0.008, 0.44), m_cream_gloss, bevel=0.012)
    box('rad_batt_latch', (0.52, 0.298, 0.65), (0.14, 0.008, 0.028), m_chrome, bevel=0.003)
    for i in range(20):
        vz = 0.32 + i * 0.036
        box(f'rad_back_vent_{i}', (-0.44, 0.293, vz), (0.82, 0.006, 0.014), m_cavity, bevel=0.002)
    box('rad_spec_plate', (-0.44, 0.294, 1.16), (0.58, 0.006, 0.13), m_dark_enamel, bevel=0.004)
    label('rad_spec_txt', 'MODEL 64-S', (-0.44, 0.2985, 1.16), 0.036, m_text_light, rot=(half_pi, 0.0, pi), depth=0.001)
    for i, (bx, bz) in enumerate(((-0.92, 0.26), (0.92, 0.26), (-0.92, 1.26), (0.92, 1.26), (0.0, 0.26), (0.0, 1.26))):
        cyl(f'rad_back_scr_{i}', (bx, 0.294, bz), 0.015, 0.006, m_chrome, bevel=0.002, rot=(half_pi, 0.0, 0.0), segments=18)

    add_screw_front('rad_case_scr_tl', -1.01, -0.273, 1.345, r=0.013, depth=0.005)
    add_screw_front('rad_case_scr_bl', -1.01, -0.273, 0.175, r=0.013, depth=0.005)
    add_screw_front('rad_case_scr_tr', 1.01, -0.273, 1.345, r=0.013, depth=0.005)
    add_screw_front('rad_case_scr_br', 1.01, -0.273, 0.175, r=0.013, depth=0.005)

    return finish('Radio')

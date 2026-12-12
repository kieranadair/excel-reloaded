import ctypes
import importlib.util
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

from PIL import Image, ImageChops


ROOT = Path(__file__).parent
OUTPUT = Path('/workspace/shared/character-motion')
OUTPUT.mkdir(parents=True, exist_ok=True)
source_spec = importlib.util.spec_from_file_location('appearance', ROOT / 'appearance-preview.py')
appearance = importlib.util.module_from_spec(source_spec)
source_spec.loader.exec_module(appearance)

BODY_PARTS = ['legs', 'left-leg', 'right-leg', 'torso', 'left-arm', 'right-arm',
              'left-arm', 'right-arm', 'head', 'head', 'head', 'head', 'head', 'head', 'torso']
EXTRA_PARTS = {
    'rhea': ['coat', 'torso', 'head', 'head', 'head', 'right-arm', 'right-arm', 'right-arm', 'right-arm'],
    'nia': ['head', 'head', 'head', 'head', 'coat', 'torso', 'torso', 'left-coat', 'right-coat'],
}
PIVOTS = {'head': (92, 82), 'left-arm': (56, 94), 'right-arm': (128, 94),
          'left-leg': (71, 156), 'right-leg': (112, 156),
          'left-coat': (64, 140), 'right-coat': (116, 140)}


def geometry(character):
    if character == 'max':
        nodes = list(ET.fromstring('<g>' + appearance.max_cells() + '</g>'))
        parts = ['head', 'head', 'head', 'left-arm', 'right-arm', 'torso', 'torso', 'torso',
                 'left-leg', 'left-leg', 'right-leg', 'right-leg']
    else:
        nodes = list(ET.fromstring('<g>' + getattr(appearance, character)() + '</g>'))
        parts = BODY_PARTS + EXTRA_PARTS[character]
    assert len(nodes) == len(parts), f'{character}: authored part assignments must cover approved shapes'
    layers = []
    for node, part in zip(nodes, parts):
        if part == 'legs':
            for name, path in [('left-leg', 'M58 152h26v54H58z'), ('right-leg', 'M100 152h26v54h-26z')]:
                layers.append({'part': name, 'svg': appearance.silhouette(path, node.attrib['fill'])})
        elif part == 'coat':
            shape = ET.tostring(node, encoding='unicode')
            for section, clip in [('torso', 'coat-top'), ('left-coat', 'coat-left'), ('right-coat', 'coat-right')]:
                layers.append({'part': section, 'svg': f'<g clip-path="url(#{clip})">{shape}</g>'})
        else:
            layers.append({'part': part, 'svg': ET.tostring(node, encoding='unicode')})
    return layers


RIGS = {name: geometry(name) for name in ['max', 'nia', 'rhea']}
CLIPS = '<defs><clipPath id="coat-top"><rect x="0" y="0" width="180" height="140"/></clipPath><clipPath id="coat-left"><rect x="0" y="140" width="90" height="110"/></clipPath><clipPath id="coat-right"><rect x="90" y="140" width="90" height="110"/></clipPath></defs>'


def interpolate(stops, progress):
    for (start, first), (end, last) in zip(stops, stops[1:]):
        if progress <= end:
            fraction = max(0, (progress - start) / (end - start))
            return first + (last - first) * fraction
    return stops[-1][1]


def max_pose(action, seconds):
    pose = {}
    if action == 'idle':
        pose['y'] = -1 + math.cos(seconds * math.tau / 2.4)
    elif action == 'input':
        progress = min(1, seconds / .22)
        pulse = interpolate([(0, 0), (.4, 1), (1, 0)], progress)
        pose.update({'right-arm': 18 * pulse, 'head': 5 * pulse})
    elif action == 'success':
        pulse = interpolate([(0, 0), (.35, 1), (.6, 1), (1, 0)], min(1, seconds / .58))
        pose['left-arm'] = 105 * pulse
    elif action == 'miss':
        progress = min(1, seconds / .38)
        pose['x'] = interpolate([(0, 0), (.25, -5), (.55, 3), (1, 0)], progress)
        pose['turn'] = interpolate([(0, 0), (.25, -4), (.55, 2), (1, 0)], progress)
        pose['head'] = interpolate([(0, 0), (.3, -10), (1, 0)], progress)
    return pose


def dance_pose(character, action, seconds, signature=None):
    if character == 'max':
        return max_pose(action, seconds)
    duration = {'idle': 2.4, 'input': .22, 'success': .6, 'miss': .38, 'milestone': 1}[action]
    progress = min(1, seconds / duration)
    envelope = math.sin(math.pi * progress) if action != 'idle' else 1
    wave = math.sin(math.tau * progress)
    bounce = math.sin(math.pi * progress) ** 2
    strength = {'idle': .12, 'input': .35, 'success': .8, 'miss': .35, 'milestone': 1}[action]
    pose = {'x': 5 * wave * strength, 'y': -8 * bounce * strength,
            'turn': 3 * wave * strength, 'head': -5 * wave * strength,
            'left-arm': 28 * wave * strength, 'right-arm': -24 * wave * strength,
            'left-leg': -13 * wave * strength, 'right-leg': 13 * wave * strength,
            'left-coat': 12 * wave * strength, 'right-coat': 12 * wave * strength}
    if action == 'miss':
        pose.update({'x': -5 * envelope, 'head': -9 * envelope,
                     'left-arm': -12 * envelope, 'right-arm': 14 * envelope})
    if signature is None:
        return pose
    if character == 'rhea':
        moves = [
            {'turn': 18 * wave, 'left-arm': 65 * envelope, 'right-arm': -30 * envelope,
             'left-coat': 36 * wave, 'right-coat': 36 * wave, 'left-leg': -22 * wave},
            {'x': 8 * wave, 'head': 14 * wave, 'right-arm': -38 * envelope,
             'left-arm': 35 * wave, 'right-leg': 20 * wave},
            {'left-arm': 90 * envelope, 'right-arm': 42 * wave, 'head': -10 * wave,
             'left-leg': -20 * wave, 'right-leg': 20 * wave},
            {'x': 20 * wave, 'y': -5 * bounce, 'left-arm': 65 * envelope,
             'right-arm': -65 * envelope, 'left-coat': 24 * wave, 'right-coat': 24 * wave},
            {'y': -18 * bounce, 'left-arm': 125 * envelope, 'right-arm': -55 * envelope,
             'head': -8 * envelope, 'left-leg': -18 * wave, 'right-leg': 18 * wave},
            {'y': -7 * bounce, 'left-leg': -28 * envelope, 'right-leg': 14 * envelope,
             'left-arm': 65 * wave, 'right-arm': -24 * envelope, 'turn': 7 * wave},
        ]
    else:
        moves = [
            {'x': -15 * envelope, 'turn': -17 * envelope, 'head': 12 * envelope,
             'left-arm': 70 * envelope, 'right-arm': -28 * envelope, 'right-leg': 25 * wave},
            {'x': 10 * wave, 'left-arm': 105 * envelope, 'right-arm': -25 * envelope,
             'left-leg': -20 * wave, 'right-leg': 20 * wave},
            {'turn': 22 * wave, 'left-arm': 80 * envelope, 'right-arm': -55 * envelope,
             'left-coat': 40 * wave, 'right-coat': 40 * wave, 'left-leg': -25 * wave},
            {'y': -28 * bounce, 'left-leg': -30 * envelope, 'right-leg': 24 * envelope,
             'left-arm': 125 * envelope, 'right-arm': -45 * envelope,
             'left-coat': 25 * envelope, 'right-coat': -25 * envelope},
            {'x': 20 * wave, 'left-arm': 65 * wave, 'right-arm': -45 * wave,
             'left-leg': -22 * wave, 'right-leg': 22 * wave, 'turn': -7 * wave},
            {'y': -20 * bounce, 'left-arm': 65 * envelope, 'right-arm': -65 * envelope,
             'left-leg': -18 * envelope, 'right-leg': 18 * envelope,
             'left-coat': 20 * wave, 'right-coat': -20 * wave},
        ]
    pose.update(moves[signature])
    if (character == 'rhea' and signature == 0) or (character == 'nia' and signature == 2):
        pose['facing'] = math.cos(math.tau * progress)
    return pose


def figure(character, pose):
    layers = []
    for layer in RIGS[character]:
        part = layer['part']
        pivot = PIVOTS.get(part, (92, 140))
        layers.append(f'<g transform="rotate({pose.get(part, 0):.3f} {pivot[0]} {pivot[1]})">{layer["svg"]}</g>')
    return f'<g transform="translate({pose.get("x", 0):.3f} {pose.get("y", 0):.3f}) rotate({pose.get("turn", 0):.3f} 92 230) translate(92 0) scale({pose.get("facing", 1):.3f} 1) translate(-92 0)" shape-rendering="crispEdges">{"".join(layers)}</g>'


def signature_effects(character, signature, seconds, pose):
    progress = min(1, seconds)
    energy = math.sin(math.pi * progress)
    pieces = []
    if (character == 'rhea' and signature == 0) or (character == 'nia' and signature in [2, 4]):
        return ''.join(f'<g opacity="{energy * .18:.3f}" transform="translate({offset * energy:.3f} 0)">{figure(character, pose)}</g>' for offset in [-26, 26])
    if character == 'rhea':
        if signature == 1:
            pieces.append(f'<path d="M160 48l22 -14v46l-22 -14z" fill="none" stroke="#4ce5d5" stroke-width="3"/>')
        elif signature == 2:
            for index in range(3):
                pieces.append(appearance.rectangle(128 + index * 17 * energy, 80 - index * 17 * energy, 12, 8, '#e6ff71'))
        elif signature == 3:
            for index in range(6):
                pieces.append(appearance.rectangle(22 + index * 25, 10 + ((index * 19 + progress * 90) % 110), 4, 14, '#4ce5d5'))
        elif signature == 4:
            for index, height in enumerate([18, 30, 44, 24, 38]):
                pieces.append(appearance.rectangle(20 + index * 30, 228 - height * energy, 20, height * energy, '#4ce5d5'))
        elif signature == 5:
            pieces.append(appearance.rectangle(10, 194, 28, 24, '#ffca55'))
            pieces.append(appearance.rectangle(15, 199, 18, 3, '#17213d'))
            pieces.append(appearance.rectangle(15, 207, 12, 3, '#17213d'))
    else:
        if signature in [0, 1]:
            for index in range(3):
                pieces.append(appearance.rectangle(16 + index * 58, 90 + index * 12, 10, 10, '#a9ff42'))
        elif signature == 3:
            for index in range(5):
                pieces.append(appearance.rectangle(20 + index * 32, 20 + progress * 130, 4, 15, '#a9ff42'))
        elif signature == 5:
            pieces.append('<ellipse cx="92" cy="228" rx="62" ry="10" fill="none" stroke="#a9ff42" stroke-width="3"/>')
    return f'<g opacity="{energy * .65:.3f}">{"".join(pieces)}</g>'


svg_library = ctypes.CDLL('librsvg-2.so.2')
cairo = ctypes.CDLL('libcairo.so.2')
gobject = ctypes.CDLL('libgobject-2.0.so.0')
svg_library.rsvg_handle_new_from_data.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_void_p]
svg_library.rsvg_handle_new_from_data.restype = ctypes.c_void_p
svg_library.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
svg_library.rsvg_handle_render_cairo.restype = ctypes.c_int
cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
cairo.cairo_image_surface_create.restype = ctypes.c_void_p
cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_create.restype = ctypes.c_void_p
cairo.cairo_image_surface_get_data.argtypes = [ctypes.c_void_p]
cairo.cairo_image_surface_get_data.restype = ctypes.c_void_p
cairo.cairo_image_surface_get_stride.argtypes = [ctypes.c_void_p]
cairo.cairo_image_surface_get_stride.restype = ctypes.c_int
for library, name in [(cairo, 'cairo_surface_flush'), (cairo, 'cairo_destroy'),
                      (cairo, 'cairo_surface_destroy'), (gobject, 'g_object_unref')]:
    getattr(library, name).argtypes = [ctypes.c_void_p]


def render(svg, width, height):
    data = svg.encode()
    handle = svg_library.rsvg_handle_new_from_data(data, len(data), None)
    assert handle, 'Invalid preview SVG'
    surface = cairo.cairo_image_surface_create(0, width, height)
    context = cairo.cairo_create(surface)
    try:
        assert svg_library.rsvg_handle_render_cairo(handle, context), 'Preview rasterisation failed'
        cairo.cairo_surface_flush(surface)
        stride = cairo.cairo_image_surface_get_stride(surface)
        pixels = ctypes.string_at(cairo.cairo_image_surface_get_data(surface), stride * height)
        return Image.frombytes('RGBA', (width, height), pixels, 'raw', 'BGRA', stride).convert('RGB')
    finally:
        cairo.cairo_destroy(context)
        cairo.cairo_surface_destroy(surface)
        gobject.g_object_unref(handle)


def document(content, width, height):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}">{CLIPS}{content}</svg>'


def save_gif(name, frames):
    palette = frames[0].quantize(colors=96)
    frames = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in frames]
    frames[0].save(OUTPUT / name, save_all=True, append_images=frames[1:], duration=50,
                   loop=0, disposal=2, optimize=False)


def ordinary_preview():
    frames = []
    for frame in range(160):
        time = frame / 20
        action_index = min(3, int(time / 2))
        action = ['idle', 'input', 'success', 'miss'][action_index]
        seconds = time % 2
        if action == 'input':
            seconds %= .5
        content = appearance.rectangle(0, 0, 960, 440, '#080f20')
        content += appearance.text(24, 34, 'ORDINARY REACTIONS / ' + action.upper(), 22, '#f0f5ff')
        for column, character in enumerate(['max', 'nia', 'rhea']):
            x = 16 + column * 316
            content += appearance.rectangle(x, 54, 300, 364, '#111d33')
            content += f'<g transform="translate({x + 55} 108) scale(1.12)">{figure(character, dance_pose(character, action, seconds))}</g>'
            content += appearance.text(x + 18, 398, {'max': 'MAX / LIMB REFERENCE', 'nia': 'NIA ARRAY', 'rhea': 'RHEA DECKSHEET'}[character], 18, '#dfff48')
        frames.append(render(document(content, 960, 440), 960, 440))
    save_gif('ordinary-reactions.gif', frames)


SIGNATURES = {
    'rhea': ['COAT-WHIP TURN', 'DATA SCAN', 'CELL-CARD FLICK', 'HOLOGRAPHIC RAIN', 'NEON SKYLINE', 'CASE CLOSED'],
    'nia': ['CELL-TIME DODGE', 'PALM STOP', 'COAT ECHOES', 'DATA LEAP', 'DIGITAL SELVES', 'GRID LEVITATION'],
}


def signature_preview(character):
    frames = []
    for frame in range(40):
        seconds = frame / 20
        content = appearance.rectangle(0, 0, 960, 760, '#080f20')
        title = 'NIA ARRAY' if character == 'nia' else 'RHEA DECKSHEET'
        content += appearance.text(24, 32, title + ' / SIX SIGNATURE DANCES', 23, '#f0f5ff')
        for signature, label in enumerate(SIGNATURES[character]):
            x, y = 16 + (signature % 3) * 316, 54 + (signature // 3) * 350
            content += appearance.rectangle(x, y, 300, 334, '#111d33')
            pose = dance_pose(character, 'milestone', seconds, signature)
            content += f'<g transform="translate({x + 55} {y + 35}) scale(1.05)">{signature_effects(character, signature, seconds, pose)}{figure(character, pose)}</g>'
            content += appearance.text(x + 14, y + 311, label, 17, '#a9ff42' if character == 'nia' else '#4ce5d5')
        frames.append(render(document(content, 960, 760), 960, 760))
    save_gif(character + '-signatures.gif', frames)


if __name__ == '__main__':
    for character in RIGS:
        original = getattr(appearance, 'max_cells' if character == 'max' else character)()
        background = appearance.rectangle(0, 0, 180, 250, '#080f20')
        before = render(document(background + f'<g shape-rendering="crispEdges">{original}</g>', 180, 250), 180, 250)
        after = render(document(background + figure(character, {}), 180, 250), 180, 250)
        assert ImageChops.difference(before, after).getbbox() is None, f'{character}: neutral rig changed approved appearance'
    (ROOT / 'dance-rigs.json').write_text(json.dumps({'pivots': PIVOTS, 'layers': RIGS}, indent=2) + '\n')
    ordinary_preview()
    signature_preview('nia')
    signature_preview('rhea')
    print('Neutral rigs match approved geometry exactly; generated three motion previews.')

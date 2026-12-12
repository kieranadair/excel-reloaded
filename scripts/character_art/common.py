import math
import xml.etree.ElementTree as ET
from . import appearance

SAMPLE_MS = 50
SIGNATURE_DURATION_MS = 2000
REST_DURATION_MS = 1000
REACTION_DURATIONS_MS = {'idle': 2400, 'input': 220, 'success': 600, 'miss': 380}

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

def combat_pose(x=0, y=0, turn=0, head=0, left_arm=0, right_arm=0, left_leg=0, right_leg=0):
    return {'x': x, 'y': y, 'turn': turn, 'head': head,
            'left-arm': left_arm, 'right-arm': right_arm,
            'left-leg': left_leg, 'right-leg': right_leg,
            'left-coat': turn * .5 - left_leg * .4,
            'right-coat': turn * .5 - right_leg * .4}

def figure(character, pose):
    layers = []
    for layer in RIGS[character]:
        part = layer['part']
        pivot = PIVOTS.get(part, (92, 140))
        layers.append(f'<g transform="rotate({pose.get(part, 0):.3f} {pivot[0]} {pivot[1]})">{layer["svg"]}</g>')
    body_pivot_y = 230 if character == 'max' else 140
    return f'<g transform="translate({pose.get("x", 0):.3f} {pose.get("y", 0):.3f}) rotate({pose.get("turn", 0):.3f} 92 {body_pivot_y})" shape-rendering="crispEdges">{"".join(layers)}</g>'

def document(content, width, height):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}">{CLIPS}{content}</svg>'

def ordinary_pose(character, action, seconds):
    if character == 'max':
        return max_pose(action, seconds)
    duration = REACTION_DURATIONS_MS[action] / 1000
    progress = min(1, seconds / duration)
    wave = math.sin(math.tau * progress)
    bounce = math.sin(math.pi * progress) ** 2
    strength = {'idle': .18, 'input': .8, 'success': 1.8, 'miss': .5}[action]
    pose = combat_pose(x=10 * wave * strength, y=-12 * bounce * strength,
                       turn=6 * wave * strength, head=-9 * wave * strength,
                       left_arm=55 * wave * strength, right_arm=-45 * wave * strength,
                       left_leg=-24 * wave * strength, right_leg=24 * wave * strength)
    if action == 'miss':
        envelope = math.sin(math.pi * progress)
        pose.update({'x': -9 * envelope, 'head': -15 * envelope,
                     'left-arm': -25 * envelope, 'right-arm': 25 * envelope})
    return pose

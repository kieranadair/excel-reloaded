import importlib.util
import json
import math
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).parent
module_spec = importlib.util.spec_from_file_location('dance', ROOT / 'dance-preview.py')
dance = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(dance)
MOVE_SECONDS = 2
LOOP_SECONDS = 3
WIDTH, HEIGHT = 1200, 920
CARD_WIDTH, STAGE_HEIGHT = 384, 350


def pose(**movement):
    current = dance.combat_pose(**movement)
    twist = math.sin(math.radians(current['turn'])) * 18
    current['left-coat'] = twist - current['left-leg'] * .4
    current['right-coat'] = twist - current['right-leg'] * .4
    return current


def frames(*stops):
    return [(0, pose()), *stops]


ABILITIES = {
    'nia': [
        {'name': 'CELL-TIME DODGE', 'kind': 'counterflip', 'description': 'Backbend, high backflip, counter-kick blast', 'frames': frames(
            (.14, pose(x=-12, y=12, turn=-30, head=20, left_arm=75, right_arm=-30, left_leg=-25, right_leg=30)),
            (.4, pose(y=-110, turn=-190, left_arm=155, right_arm=-100, left_leg=65, right_leg=-35)),
            (.6, pose(y=-70, turn=-340, left_arm=90, right_arm=-90, left_leg=105, right_leg=-20)),
            (.76, pose(x=12, turn=-360, left_arm=120, right_arm=-65, left_leg=85, right_leg=-10)),
            (1, pose(turn=-360)))},
        {'name': 'PALM STOP', 'kind': 'palmshot', 'description': 'Grounded charge, giant palm projectile, recoil', 'frames': frames(
            (.22, pose(x=-25, y=15, turn=-15, left_arm=-30, right_arm=-40, left_leg=-30, right_leg=30)),
            (.36, pose(x=8, turn=10, left_arm=85, right_arm=95, left_leg=-35, right_leg=20)),
            (.5, pose(x=-20, turn=-12, left_arm=90, right_arm=100, left_leg=-40, right_leg=35)),
            (.78, pose(x=-8, left_arm=70, right_arm=75, left_leg=-25, right_leg=25)),
            (1, pose()))},
        {'name': 'COAT ECHOES', 'kind': 'tornado', 'description': 'Double aerial spin, coat cyclone, energy rings', 'frames': frames(
            (.12, pose(y=15, turn=-20, left_arm=-25, right_arm=35, left_leg=-30, right_leg=30)),
            (.36, pose(y=-65, turn=200, left_arm=90, right_arm=-90, left_leg=-35, right_leg=35)),
            (.64, pose(y=-90, turn=550, left_arm=120, right_arm=-110, left_leg=60, right_leg=-60)),
            (.84, pose(y=8, turn=720, left_arm=160, right_arm=-80, left_leg=-40, right_leg=40)),
            (1, pose(turn=720)))},
        {'name': 'DATA LEAP', 'kind': 'rocket', 'description': 'Rocket uppercut, aerial fist, explosive landing', 'frames': frames(
            (.18, pose(y=20, turn=-18, left_arm=-70, right_arm=20, left_leg=-30, right_leg=30)),
            (.34, pose(y=-125, turn=12, left_arm=175, right_arm=-25, left_leg=-60, right_leg=35)),
            (.6, pose(y=-95, turn=-12, left_arm=170, right_arm=-70, left_leg=80, right_leg=-45)),
            (.76, pose(y=14, left_arm=85, right_arm=-100, left_leg=-50, right_leg=45)),
            (1, pose()))},
        {'name': 'DIGITAL SELVES', 'kind': 'teleport', 'description': 'Teleport left/right, three punch afterimages', 'frames': frames(
            (.18, pose(x=-65, y=-8, turn=-15, left_arm=130, right_arm=65, left_leg=-25, right_leg=25)),
            (.38, pose(x=65, y=-12, turn=15, left_arm=70, right_arm=100, left_leg=-35, right_leg=30)),
            (.6, pose(x=-50, y=-20, turn=-15, left_arm=160, right_arm=-40, left_leg=90, right_leg=-20)),
            (.8, pose(x=20, turn=10, left_arm=100, right_arm=-100, left_leg=-40, right_leg=40)),
            (1, pose()))},
        {'name': 'GRID LEVITATION', 'kind': 'nova', 'description': 'Float, build a force sphere, radial supernova', 'frames': frames(
            (.18, pose(y=-30, left_arm=65, right_arm=-65, left_leg=-25, right_leg=25)),
            (.44, pose(y=-65, left_arm=120, right_arm=-100, left_leg=-45, right_leg=45)),
            (.62, pose(y=-70, left_arm=170, right_arm=-150, left_leg=-60, right_leg=60)),
            (.84, pose(y=-20, left_arm=90, right_arm=-90, left_leg=-30, right_leg=30)),
            (1, pose()))},
    ],
    'rhea': [
        {'name': 'COAT-WHIP TURN', 'kind': 'coatcyclone', 'description': 'Coat wind-up, full spin kick, sweeping shockwave', 'frames': frames(
            (.16, pose(x=-15, y=10, turn=-30, left_arm=-50, right_arm=35, left_leg=-25, right_leg=25)),
            (.4, pose(y=-85, turn=190, left_arm=100, right_arm=-90, left_leg=100, right_leg=-20)),
            (.62, pose(y=-50, turn=340, left_arm=150, right_arm=-80, left_leg=105, right_leg=-30)),
            (.8, pose(turn=360, left_arm=100, right_arm=-80, left_leg=-45, right_leg=35)),
            (1, pose(turn=360)))},
        {'name': 'DATA SCAN', 'kind': 'laser', 'description': 'Scanner charge, sustained sweeping neon beam', 'frames': frames(
            (.18, pose(x=-12, turn=-15, head=15, left_arm=40, right_arm=-40, left_leg=-20, right_leg=25)),
            (.32, pose(x=-10, turn=-5, left_arm=90, right_arm=100, left_leg=-40, right_leg=35)),
            (.68, pose(x=-20, turn=8, left_arm=110, right_arm=75, left_leg=-45, right_leg=40)),
            (.82, pose(turn=-10, left_arm=70, right_arm=40, left_leg=-25, right_leg=25)),
            (1, pose()))},
        {'name': 'CELL-CARD FLICK', 'kind': 'cards', 'description': 'Six glowing cards fan out and fade offscreen', 'frames': frames(
            (.18, pose(x=-15, turn=-18, left_arm=-25, right_arm=-15, left_leg=-25, right_leg=25)),
            (.34, pose(x=10, turn=15, left_arm=100, right_arm=95, left_leg=-35, right_leg=25)),
            (.54, pose(x=-8, turn=-10, left_arm=140, right_arm=115, left_leg=20, right_leg=-20)),
            (.76, pose(x=10, turn=10, left_arm=90, right_arm=65, left_leg=-30, right_leg=25)),
            (1, pose()))},
        {'name': 'HOLOGRAPHIC RAIN', 'kind': 'scissor', 'description': 'Sky-high scissor kick, neon rain and kick trails', 'frames': frames(
            (.16, pose(y=18, turn=-18, left_arm=-45, right_arm=20, left_leg=-30, right_leg=30)),
            (.34, pose(y=-120, turn=10, left_arm=100, right_arm=-85, left_leg=100, right_leg=-80)),
            (.54, pose(y=-100, turn=-15, left_arm=145, right_arm=-55, left_leg=-90, right_leg=100)),
            (.76, pose(y=10, left_arm=80, right_arm=-70, left_leg=-45, right_leg=40)),
            (1, pose()))},
        {'name': 'NEON SKYLINE', 'kind': 'skyline', 'description': 'Star jump, city erupts, giant neon explosion', 'frames': frames(
            (.2, pose(y=20, left_arm=-55, right_arm=35, left_leg=-30, right_leg=30)),
            (.38, pose(y=-110, left_arm=165, right_arm=-130, left_leg=-60, right_leg=60)),
            (.6, pose(y=-80, left_arm=90, right_arm=-90, left_leg=-70, right_leg=70)),
            (.8, pose(y=12, left_arm=130, right_arm=-110, left_leg=-45, right_leg=45)),
            (1, pose()))},
        {'name': 'CASE CLOSED', 'kind': 'groundslam', 'description': 'Aerial hammer punch, ground cracks, huge blast', 'frames': frames(
            (.16, pose(y=-20, left_arm=170, right_arm=-145, left_leg=-25, right_leg=25)),
            (.36, pose(y=-95, turn=20, left_arm=175, right_arm=-145, left_leg=-40, right_leg=50)),
            (.53, pose(y=65, turn=-15, head=15, left_arm=-30, right_arm=150, left_leg=85, right_leg=-85)),
            (.76, pose(y=35, turn=-10, left_arm=30, right_arm=110, left_leg=60, right_leg=-60)),
            (1, pose()))},
    ],
}


def sample(ability, progress):
    stops = ability['frames']
    for (start, first), (end, last) in zip(stops, stops[1:]):
        if progress <= end:
            fraction = max(0, (progress - start) / (end - start))
            eased = fraction * fraction * (3 - 2 * fraction)
            return {key: first[key] + (last[key] - first[key]) * eased for key in first}
    return stops[-1][1]


def opacity(content, alpha):
    return f'<g opacity="{max(0, min(1, alpha)):.3f}">{content}</g>'


def starburst(x, y, age, colour, radius=100):
    if not 0 <= age <= 1:
        return ''
    size = radius * (.25 + age)
    points = []
    for index in range(24):
        angle = math.tau * index / 24
        distance = size * (1 if index % 2 == 0 else .4)
        points.append(f'{x + math.cos(angle) * distance:.2f},{y + math.sin(angle) * distance:.2f}')
    flash = f'<polygon points="{" ".join(points)}" fill="{colour}"/>'
    flash += f'<circle cx="{x}" cy="{y}" r="{size * .25:.2f}" fill="#fff8ce"/>'
    for index in range(12):
        angle = math.tau * index / 12
        distance = size * 1.4
        flash += dance.appearance.rectangle(x + math.cos(angle) * distance, y + math.sin(angle) * distance, 8, 8, colour)
    return opacity(flash, (1 - age) ** .65)


def ring(x, y, radius, colour, alpha, thickness=5):
    return opacity(f'<ellipse cx="{x}" cy="{y}" rx="{radius}" ry="{radius * .32}" fill="none" stroke="{colour}" stroke-width="{thickness}"/>', alpha)


def hand_position(current_pose):
    def rotate(x, y, degrees, pivot_x, pivot_y):
        angle = math.radians(degrees)
        return (pivot_x + math.cos(angle) * (x - pivot_x) - math.sin(angle) * (y - pivot_y),
                pivot_y + math.sin(angle) * (x - pivot_x) + math.cos(angle) * (y - pivot_y))
    x, y = rotate(156, 45, current_pose['right-arm'], 128, 94)
    x, y = rotate(x, y, current_pose['turn'], 92, 140)
    return 95 + .9 * (x + current_pose['x']), 112 + .9 * (y + current_pose['y'])


def projectile(x, y, age, colour, slope=0, card=False):
    if not 0 <= age <= 1:
        return ''
    travel = 340 * age
    end_x, end_y = x + travel, y + slope * travel
    trail = f'<path d="M{end_x - 65} {end_y - slope * 65}L{end_x} {end_y}" stroke="{colour}" stroke-width="{8 if card else 22}" opacity=".4"/>'
    if card:
        trail += f'<g transform="translate({end_x} {end_y}) rotate({age * 540})"><rect x="-13" y="-9" width="26" height="18" fill="{colour}"/><path d="M-7 0H7M0 -5V5" stroke="#111d33" stroke-width="3"/></g>'
    else:
        trail += f'<ellipse cx="{end_x}" cy="{end_y}" rx="24" ry="17" fill="{colour}"/><ellipse cx="{end_x}" cy="{end_y}" rx="14" ry="9" fill="#fff8ce"/>'
    return opacity(trail, 1 - age ** 1.5)


def effects(character, ability, progress, current_pose):
    kind = ability['kind']
    colour = '#a9ff42' if character == 'nia' else '#4ce5d5'
    hand_x, hand_y = hand_position(current_pose)
    result = ''
    if kind == 'palmshot':
        charge = max(0, 1 - abs(progress - .25) / .14)
        result += starburst(hand_x, hand_y, .2, colour, 35 * charge) if charge else ''
        origin_x, origin_y = hand_position(sample(ability, .36))
        result += projectile(origin_x, origin_y, (progress - .36) / .52, colour)
    elif kind == 'laser' and .2 < progress < .78:
        strength = min(1, (progress - .2) * 12, (.78 - progress) * 12)
        result += opacity(f'<path d="M{hand_x} {hand_y}L460 {hand_y - 25}L460 {hand_y + 25}Z" fill="{colour}" opacity=".35"/><path d="M{hand_x} {hand_y}L460 {hand_y}" stroke="{colour}" stroke-width="15"/><path d="M{hand_x} {hand_y}L460 {hand_y}" stroke="#fff8ce" stroke-width="5"/>', strength)
        result += starburst(hand_x, hand_y, .2, colour, 28)
    elif kind == 'cards':
        for index in range(6):
            release = .28 + index * .035
            origin_x, origin_y = hand_position(sample(ability, release))
            result += projectile(origin_x, origin_y, (progress - release) / .55, '#e6ff71', (index - 2.5) * .22, True)
    elif kind in ['tornado', 'coatcyclone']:
        for offset in range(3):
            radius = 30 + 115 * ((progress * 2 + offset / 3) % 1)
            result += ring(190, 240 - offset * 45, radius, colour, math.sin(math.pi * progress) * .65)
        result += starburst(190, 310, (progress - .78) / .2, colour, 95)
    elif kind in ['rocket', 'scissor']:
        for index in range(8):
            if kind == 'rocket':
                result += opacity(dance.appearance.rectangle(145 + index * 10, 310 - progress * 180 + index * 8, 6, 50, colour), max(0, 1 - abs(progress - .35) * 3))
            else:
                result += opacity(dance.appearance.rectangle(35 + index * 44, (progress * 330 + index * 31) % 320, 5, 34, colour), math.sin(math.pi * progress))
        result += starburst(190, 310, (progress - .74) / .24, colour, 120)
    elif kind == 'teleport':
        for index, trigger in enumerate([.2, .4, .62]):
            result += projectile(90 + (index % 2) * 170, 200 - index * 20, (progress - trigger) / .3, colour)
    elif kind in ['nova', 'skyline', 'groundslam', 'counterflip']:
        trigger = {'nova': .54, 'skyline': .58, 'groundslam': .52, 'counterflip': .7}[kind]
        center_y = 190 if kind in ['nova', 'skyline'] else 310
        fade_duration = .28 if kind == 'counterflip' else .38
        result += starburst(190, center_y, (progress - trigger) / fade_duration, colour, 150)
        if kind == 'nova':
            result += ring(190, 190, 120 * min(1, progress / .5), colour, max(0, 1 - progress / .6), 8)
        elif kind == 'skyline':
            for index, height in enumerate([55, 90, 130, 70, 110]):
                growth = max(0, min(1, (progress - .25) / .3))
                result += opacity(dance.appearance.rectangle(55 + index * 55, 320 - height * growth, 30, height * growth, '#ff4ecb'), max(0, 1 - (progress - .65) / .3))
        elif kind == 'groundslam' and progress > .52:
            result += opacity('<path d="M190 310l-35 -15 -22 17 -40 -18 -55 20M190 310l38 -18 30 20 38 -22 45 15" fill="none" stroke="#ff4ecb" stroke-width="6"/>', max(0, 1 - (progress - .52) / .48))
        elif kind == 'counterflip':
            result += projectile(200, 200, (progress - .6) / .4, colour, -.2)
    return result


def actor(character, current_pose):
    return f'<g transform="translate(95 112) scale(.9)">{dance.figure(character, current_pose)}</g>'


def make_preview(character):
    rendered = []
    for frame in range(int(LOOP_SECONDS * 20)):
        progress = min(1, frame / 20 / MOVE_SECONDS)
        content = dance.appearance.rectangle(0, 0, WIDTH, HEIGHT, '#080f20')
        title = 'NIA ARRAY' if character == 'nia' else 'RHEA DECKSHEET'
        content += dance.appearance.text(20, 34, title + ' / SIGNATURE POWER MOVES', 26, '#f0f5ff')
        for index, ability in enumerate(ABILITIES[character]):
            x, y = 12 + (index % 3) * 396, 58 + (index // 3) * 424
            current_pose = sample(ability, progress)
            stage = dance.appearance.rectangle(0, 0, CARD_WIDTH, STAGE_HEIGHT, '#111d33')
            stage += ring(190, 320, 65, '#63708e', .5, 2)
            if ability['kind'] in ['teleport', 'tornado', 'coatcyclone'] and progress < .9:
                for delay in [.045, .09, .135]:
                    stage += opacity(actor(character, sample(ability, max(0, progress - delay))), .12)
            stage += actor(character, current_pose)
            stage += effects(character, ability, progress, current_pose)
            content += f'<svg x="{x}" y="{y}" width="{CARD_WIDTH}" height="{STAGE_HEIGHT}" overflow="hidden">{stage}</svg>'
            content += dance.appearance.text(x + 12, y + 379, ability['name'], 20, '#a9ff42' if character == 'nia' else '#4ce5d5')
            content += dance.appearance.text(x + 12, y + 402, ability['kind'].upper(), 12, '#a5b7d7', 500)
        rendered.append(dance.render(dance.document(content, WIDTH, HEIGHT), WIDTH, HEIGHT))
    palette_samples = Image.new('RGB', (WIDTH, HEIGHT * 4))
    for index, frame in enumerate([rendered[0], rendered[12], rendered[24], rendered[32]]):
        palette_samples.paste(frame, (0, index * HEIGHT))
    palette = palette_samples.quantize(colors=160)
    rendered = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in rendered]
    path = dance.OUTPUT / (character + '-powers-v3.gif')
    rendered[0].save(path, save_all=True, append_images=rendered[1:], duration=50, loop=0, disposal=2, optimize=False)
    print(path)


if __name__ == '__main__':
    (ROOT / 'power-choreography.json').write_text(json.dumps({'moveSeconds': MOVE_SECONDS, 'loopSeconds': LOOP_SECONDS, 'abilities': ABILITIES}, indent=2) + '\n')
    make_preview('nia')
    make_preview('rhea')

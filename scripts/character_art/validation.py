import json
from . import cast, power, runtime


def check_attachments():
    worn = cast.part_transform('helmet', {'head': 12})
    airborne = cast.part_transform('helmet', {'head': 12, 'helmet-y': -50})
    assert worn.startswith('rotate(12.000 92 82)'), 'Worn helmet must follow the head'
    assert not airborne.startswith('rotate(12.000 92 82)'), 'Thrown helmet must move independently'
    x, y = cast.wrist_position(power.pose())
    assert abs(x - 235.4) < .0001 and abs(y - 178.6) < .0001, 'Spy effects must start at the watch center, not the scanner anchor'


def check_compiled(path):
    compiled = (json.dumps(runtime.compile_motion(), separators=(',', ':')) + '\n').encode()
    assert compiled == path.read_bytes(), 'Authoring source differs from runtime asset; build and review the change'
    check_attachments()


def check_motion():
    from .graphics import pixels
    art, common = cast.art, cast.dance
    background = art.rectangle(0, 0, 384, 350, '#111d33')
    blank, _ = pixels(common.document(background, 384, 350), 384, 350)
    count = 0
    for group, abilities in [(power, power.ABILITIES), (cast, cast.ABILITIES)]:
        for character, moves in abilities.items():
            for move in moves:
                progress = .999
                current = power.sample(move, progress) if group is power else cast.sample(character, move, progress)
                effects = group.effects(character, move, progress, current)
                rendered, _ = pixels(common.document(background + effects, 384, 350), 384, 350)
                assert max(abs(a - b) for a, b in zip(blank, rendered)) <= 2, f'{character}/{move["name"]}: effects must fade or exit before rest'
                count += 1
    check_attachments()
    return count

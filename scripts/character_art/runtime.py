import math
from . import cast
power, dance = cast.power, cast.dance

CHARACTERS = {
    'rhea-decksheet': 'rhea', 'nia-array': 'nia', 'robocopy': 'robocopy',
    'luke-cellwalker': 'luke', 'zero-cell': 'zero', 'sheet-racer': 'racer', '0-08': 'spy',
}

def rounded(pose):
    return {part: round(value, 3) for part, value in pose.items()}

def ordinary(character, action, basic_index=0):
    duration = dance.REACTION_DURATIONS_MS[action]
    samples = []
    for index in range(math.ceil(duration / dance.SAMPLE_MS) + 1):
        current = dance.ordinary_pose(character, action, min(index * (dance.SAMPLE_MS / 1000), duration / 1000))
        if character == 'robocopy':
            current = {part: round(value / 5) * 5 for part, value in current.items()}
        elif character == 'racer':
            current['turn'] *= 1.5
        elif character == 'zero':
            current['y'] *= 1.3
        if basic_index:
            amplitude = [.85, 1.12, .95][basic_index - 1]
            for part in ['left-arm', 'right-arm', 'left-leg', 'right-leg', 'head']:
                current[part] *= amplitude
            if basic_index % 2:
                current['x'] *= -1
                current['turn'] *= -1
        samples.append({'pose': rounded(current), 'effects': ''})
    return {'durationMs': duration, 'loop': action == 'idle', 'frames': samples}

def compile_motion():
    runtime = {}
    for character_id, character in CHARACTERS.items():
        is_original_proof = character in ['nia', 'rhea']
        layers = dance.RIGS[character] if is_original_proof else cast.RIGS[character]
        authored = power.ABILITIES[character] if is_original_proof else cast.ABILITIES[character]
        signatures = []
        for ability in authored:
            samples = []
            for index in range(math.ceil(dance.SIGNATURE_DURATION_MS / dance.SAMPLE_MS) + 1):
                progress = index / (dance.SIGNATURE_DURATION_MS / dance.SAMPLE_MS)
                pose = power.sample(ability, progress) if is_original_proof else cast.sample(character, ability, progress)
                effects = power.effects(character, ability, progress, pose) if is_original_proof else cast.effects(character, ability, progress, pose)
                samples.append({'pose': rounded(pose), 'effects': effects})
            signatures.append({'name': ability['name'], 'durationMs': dance.SIGNATURE_DURATION_MS, 'loop': False, 'frames': samples})
        runtime[character_id] = {
            'layers': layers, 'pivots': {**dance.PIVOTS, **cast.EXTRA_PIVOTS},
            'idle': ordinary(character, 'idle'),
            'input': [ordinary(character, 'input', variant) for variant in range(3)],
            'success': [ordinary(character, 'success', variant) for variant in range(4)],
            'miss': ordinary(character, 'miss'), 'signatures': signatures,
        }
    return {'sampleMs': dance.SAMPLE_MS, 'characters': runtime}

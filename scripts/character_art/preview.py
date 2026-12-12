from pathlib import Path
from . import cast, power, runtime
from .graphics import image

PROOF_MOVES = {
    'nia': [1, 0, 5], 'rhea': [1, 3, 5], 'robocopy': [0, 2, 5],
    'luke': [0, 2, 4], 'zero': [0, 1, 3], 'racer': [0, 3, 4], 'spy': [0, 1, 3],
}

def make_preview(character_id, output, proof=False):
    from PIL import Image
    character = runtime.CHARACTERS[character_id]
    group = power if character in power.ABILITIES else cast
    abilities = group.ABILITIES[character]
    selected = [abilities[index] for index in (PROOF_MOVES[character] if proof else range(6))]
    art, common = cast.art, cast.dance
    colour = '#a9ff42' if character == 'nia' else '#4ce5d5' if character == 'rhea' else cast.CAST[character]['accent']
    width, height = 1200, 496 if proof else 920
    rendered = []
    for frame in range((common.SIGNATURE_DURATION_MS + common.REST_DURATION_MS) // common.SAMPLE_MS):
        progress = min(1, frame * common.SAMPLE_MS / common.SIGNATURE_DURATION_MS)
        content = art.rectangle(0, 0, width, height, '#080f20') + art.text(20, 34, character_id.upper() + ' / ' + ('VARIETY PROOF' if proof else 'POWER MOVES'), 26, '#f0f5ff')
        for index, move in enumerate(selected):
            x, y = 12 + (index % 3) * 396, 58 + (index // 3) * 424
            current = power.sample(move, progress) if group is power else cast.sample(character, move, progress)
            stage = art.rectangle(0, 0, 384, 350, '#111d33') + power.ring(190, 320, 65, '#63708e', .5, 2)
            if group is power and move['kind'] in ['teleport', 'tornado', 'coatcyclone'] and progress < .9:
                for delay in [.045, .09, .135]:
                    stage += power.opacity(power.actor(character, power.sample(move, max(0, progress - delay))), .12)
            stage += group.actor(character, current) + group.effects(character, move, progress, current)
            content += f'<svg x="{x}" y="{y}" width="384" height="350" overflow="hidden">{stage}</svg>'
            content += art.text(x + 12, y + 379, move['name'], 19, colour)
        rendered.append(image(common.document(content, width, height), width, height))
    palette_samples = Image.new('RGB', (width, height * 4))
    for index, frame in enumerate([rendered[0], rendered[12], rendered[24], rendered[32]]):
        palette_samples.paste(frame, (0, index * height))
    palette = palette_samples.quantize(colors=160)
    rendered = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in rendered]
    output = Path(output)
    output.mkdir(parents=True, exist_ok=True)
    path = output / (character_id + ('-proof.gif' if proof else '-moves.gif'))
    rendered[0].save(path, save_all=True, append_images=rendered[1:], duration=common.SAMPLE_MS, loop=0, disposal=2, optimize=False)
    return path

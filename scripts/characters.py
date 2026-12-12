import argparse
import hashlib
import json
from pathlib import Path


REPO = Path(__file__).resolve().parents[1]
RUNTIME = REPO / 'src/assets/characters/block-motion.json'


def inspect_character(character_id=None):
    data = json.loads(RUNTIME.read_text())
    selected = data['characters'] if character_id is None else {character_id: data['characters'][character_id]}
    return {'sampleMs': data['sampleMs'], 'bytes': RUNTIME.stat().st_size,
            'characters': {name: {'parts': len(character['layers']), 'signatures': [
                {'name': clip['name'], 'durationMs': clip['durationMs']} for clip in character['signatures']
            ]} for name, character in selected.items()}}


def main():
    parser = argparse.ArgumentParser(description='Inspect, validate, build or preview the authored block characters without a browser.')
    commands = parser.add_subparsers(dest='command', required=True)
    inspect = commands.add_parser('inspect')
    inspect.add_argument('character', nargs='?')
    check = commands.add_parser('check')
    check.add_argument('--motion', action='store_true', help='Also raster-check effect expiry; requires system Cairo/librsvg.')
    build = commands.add_parser('build')
    build.add_argument('--output', type=Path, default=REPO / '.tmp/characters/block-motion.json')
    preview = commands.add_parser('preview')
    preview.add_argument('--character', default='nia-array')
    preview.add_argument('--proof', action='store_true', help='Preview three contrasting moves before producing the full set.')
    preview.add_argument('--output', type=Path, default=REPO / '.tmp/characters')
    args = parser.parse_args()
    if args.command == 'inspect':
        print(json.dumps(inspect_character(args.character), indent=2))
        return
    from character_art import runtime, validation
    if args.command == 'check':
        validation.check_compiled(RUNTIME)
        count = validation.check_motion() if args.motion else 0
        print(f'Character source matches accepted runtime; attachment checks passed; {count}raster expiry checks.')
    elif args.command == 'build':
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(runtime.compile_motion(), separators=(',', ':')) + '\n')
        digest = hashlib.sha256(args.output.read_bytes()).hexdigest()
        if args.output.resolve() == RUNTIME.resolve():
            provenance_path = RUNTIME.with_name('block-provenance.json')
            provenance = json.loads(provenance_path.read_text())
            provenance['sha256'] = digest
            provenance_path.write_text(json.dumps(provenance, indent=2) + '\n')
        print(json.dumps({'output': str(args.output), 'sha256': digest}))
    elif args.command == 'preview':
        validation.check_motion()
        from character_art.preview import make_preview
        print(make_preview(args.character, args.output, args.proof))


if __name__ == '__main__':
    try:
        main()
    except (AssertionError, KeyError, OSError, ModuleNotFoundError) as error:
        raise SystemExit(f'Character tool: {error}. See docs/CHARACTERS.txt for commands and preview dependencies.')

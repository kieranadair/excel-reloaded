from pathlib import Path
from xml.sax.saxutils import escape


def rectangle(x, y, width, height, colour):
    return f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{colour}"/>'


def silhouette(points, colour):
    return f'<path d="{points}" fill="{colour}"/>'


def text(x, y, value, size, colour, weight=700):
    return f'<text x="{x}" y="{y}" fill="{colour}" font-family="DejaVu Sans, sans-serif" font-size="{size}" font-weight="{weight}">{escape(value)}</text>'


def max_cells():
    return ''.join([
        silhouette('M68 18h48v12h12v40h-12v12H68V70H56V30h12z', '#ddff59'),
        silhouette('M68 38h48v12H68zM81 60h27v7H81z', '#11182a'),
        silhouette('M72 38h12v8H72zM99 38h12v8H99z', '#fff'),
        silhouette('M38 90h20v48H26v-18h12z', '#ddff59'),
        silhouette('M126 88h20v-25h20v50h-20v25h-20z', '#ddff59'),
        silhouette('M58 88h68v68H58z', '#ddff59'),
        silhouette('M58 110h68v46H58z', '#e048b7'),
        silhouette('M58 82h68v15H58z', '#353153'),
        silhouette('M58 156h26v50H58z', '#e048b7'),
        silhouette('M46 206h38v18H34v-10h12z', '#d8f6ff'),
        silhouette('M100 156h26v38h20v20h-46z', '#e048b7'),
        silhouette('M100 214h58v18h-58z', '#d8f6ff'),
    ])


def block_person(skin, suit, hair, accent, boots='#d8f6ff'):
    return ''.join([
        silhouette('M58 152h26v54H58zM100 152h26v54h-26z', suit),
        rectangle(46, 206, 38, 18, boots), rectangle(100, 206, 42, 18, boots),
        rectangle(58, 86, 68, 70, suit),
        silhouette('M38 88h20v38H26v-18h12z', suit),
        silhouette('M126 88h20V64h20v48h-20v16h-20z', suit),
        rectangle(26, 126, 22, 16, skin), rectangle(146, 48, 20, 18, skin),
        rectangle(76, 74, 28, 16, skin),
        silhouette('M68 20h44v10h12v40h-12v12H68V70H56V30h12z', skin),
        silhouette('M56 20h12V10h44v10h12v20h-12V28H68v14H56z', hair),
        rectangle(70, 46, 8, 8, '#101729'), rectangle(100, 46, 8, 8, '#101729'),
        rectangle(82, 65, 20, 5, '#101729'), rectangle(58, 142, 68, 10, accent),
    ])


def rhea():
    return block_person('#915034', '#ae70ff', '#17213d', '#4ce5d5', '#4ce5d5') + ''.join([
        silhouette('M54 82h22l14 16 14-16h26v102h-28v-72H78v72H50z', '#ed9c36'),
        silhouette('M54 82h22l14 16-14 18-22-20zM104 82h26v18l-26 16-14-18z', '#ffca55'),
        silhouette('M56 30V12h18V2h32v10h16v18h-18V18H76v12z', '#d953ec'),
        rectangle(58, 36, 12, 18, '#4ce5d5'), rectangle(60, 61, 8, 10, '#ffdf58'),
        rectangle(142, 30, 30, 34, '#18253c'), rectangle(148, 36, 18, 20, '#4ce5d5'),
        rectangle(150, 40, 12, 4, '#e6ff71'), rectangle(150, 48, 8, 4, '#e6ff71'),
    ])


def robocopy():
    return block_person('#b3c4d4', '#8995b5', '#c8e0f0', '#d953ec', '#b3c4d4') + ''.join([
        silhouette('M56 16h68v46H56z', '#b3c4d4'), rectangle(56, 36, 68, 16, '#18253c'),
        rectangle(64, 40, 52, 7, '#63f5ed'), rectangle(72, 64, 36, 9, '#5b627c'),
        rectangle(48, 84, 84, 18, '#c8e0f0'), rectangle(66, 110, 52, 22, '#303d62'),
        rectangle(76, 114, 32, 8, '#d953ec'), rectangle(26, 88, 28, 24, '#b3c4d4'),
        rectangle(130, 88, 28, 24, '#b3c4d4'), rectangle(58, 170, 26, 18, '#c8e0f0'),
        rectangle(100, 170, 26, 18, '#c8e0f0'),
    ])


def luke():
    return block_person('#c58a60', '#e8e1c7', '#3d2730', '#9c5deb', '#37415c') + ''.join([
        silhouette('M58 86h20l14 20 14-20h20v78H58z', '#f8f0dc'),
        silhouette('M78 86l36 56h-18L68 96z', '#bb8bff'), rectangle(58, 140, 68, 13, '#40375c'),
        rectangle(84, 140, 18, 13, '#e7bd5f'),
        silhouette('M56 30V12h16V2h36v10h16v20h-16V22H92v10H76V22H66v14z', '#3d2730'),
        rectangle(150, 4, 12, 55, '#57fbef'), rectangle(146, 54, 20, 18, '#576888'),
    ])


def zero():
    return block_person('#ddb18b', '#714ecb', '#26d7da', '#e4ff51', '#d953ec') + ''.join([
        silhouette('M56 30V12h12V2h16v12h16V2h12v14h12v20h-20V24H84v10z', '#26d7da'),
        rectangle(48, 34, 14, 30, '#e4ff51'), rectangle(118, 34, 14, 30, '#e4ff51'),
        rectangle(50, 24, 80, 9, '#e4ff51'), rectangle(78, 91, 30, 40, '#1c2847'),
        rectangle(87, 99, 12, 20, '#e4ff51'), rectangle(36, 127, 104, 22, '#253254'),
        rectangle(42, 133, 92, 5, '#26d7da'), rectangle(48, 141, 80, 3, '#d953ec'),
        rectangle(52, 88, 12, 31, '#d953ec'), rectangle(122, 88, 10, 31, '#d953ec'),
    ])


def nia():
    return block_person('#ae724d', '#293b56', '#142033', '#a9ff42', '#a9ff42') + ''.join([
        silhouette('M56 28V10h60v18h12v54h-14V30H72v48H54V28z', '#142033'),
        rectangle(62, 41, 54, 16, '#070c18'), rectangle(68, 44, 14, 4, '#a9ff42'),
        rectangle(96, 44, 14, 4, '#a9ff42'),
        silhouette('M52 84h26l14 22 14-22h26v112h-30v-72H80v72H50z', '#293b56'),
        silhouette('M78 84l14 22-12 22-16-38zM106 84l-14 22 12 22 16-38z', '#41526e'),
        rectangle(88, 116, 7, 30, '#a9ff42'), rectangle(52, 185, 26, 7, '#a9ff42'),
        rectangle(104, 185, 26, 7, '#a9ff42'),
    ])


def racer():
    return block_person('#b87a4f', '#f8f0df', '#332034', '#f244a9', '#f244a9') + ''.join([
        silhouette('M56 28V12h12V4h44v8h12v50h-12V28H68v34H56z', '#f8f0df'),
        rectangle(82, 4, 18, 25, '#f244a9'), rectangle(66, 32, 48, 8, '#62f4e8'),
        silhouette('M72 88h36v42H72z', '#f244a9'), rectangle(82, 92, 16, 25, '#f8f0df'),
        rectangle(32, 90, 20, 14, '#62f4e8'), rectangle(130, 90, 22, 14, '#62f4e8'),
        rectangle(64, 162, 12, 40, '#62f4e8'), rectangle(108, 162, 12, 40, '#62f4e8'),
        rectangle(146, 35, 27, 13, '#17233b'), rectangle(146, 35, 9, 6, '#f8f0df'),
        rectangle(164, 35, 9, 6, '#f8f0df'), rectangle(155, 41, 9, 7, '#f8f0df'),
    ])


def spy():
    return block_person('#e1ad8c', '#29364f', '#172033', '#72f0ff', '#f244a9') + ''.join([
        silhouette('M56 30V10h12V2h44v8h12v20h-16V20H80v12H66v42H54V30z', '#172033'),
        silhouette('M72 86l18 20 18-20-8 47H82z', '#f4efdf'),
        silhouette('M58 84h14l18 22-14 18-18-24zM108 84h18v16l-18 24-18-18z', '#4b6684'),
        rectangle(60, 61, 8, 8, '#72f0ff'), rectangle(112, 61, 8, 8, '#72f0ff'),
        rectangle(144, 68, 24, 12, '#72f0ff'), rectangle(150, 70, 10, 8, '#17233b'),
        rectangle(84, 137, 18, 16, '#72f0ff'), rectangle(88, 141, 10, 8, '#17233b'),
    ])


cast = [
    ('MAX CELLS', 'ORIGINAL / UNCHANGED', max_cells, '#ddff59'),
    ('RHEA DECKSHEET', 'NEON DETECTIVE', rhea, '#4ce5d5'),
    ('ROBOCOPY', 'MECHANICAL GROOVE', robocopy, '#c3a6ff'),
    ('LUKE CELLWALKER', 'FEEL THE FORMULAS FLOW', luke, '#69fbff'),
    ('ZERO CELL', 'HACK THE DANCEFLOOR', zero, '#dfff48'),
    ('NIA ARRAY', 'THERE IS NO MOUSE', nia, '#a9ff42'),
    ('SHEET RACER', 'FULL THROTTLE', racer, '#ff5bc9'),
    ('0.08', 'LICENSED TO FILL', spy, '#72f0ff'),
]

parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1040" viewBox="0 0 1600 1040">', rectangle(0, 0, 1600, 1040, '#080f20')]
parts += [text(44, 52, 'EXCELRELOADED / BLOCK CAST', 30, '#f0f5ff'), text(44, 82, 'APPEARANCE STUDY 01  |  Same cast. New geometry. Max stays Max.', 17, '#a3b4d2', 500)]
for index, (name, subtitle, figure, accent) in enumerate(cast):
    x = 32 + (index % 4) * 392
    y = 112 + (index // 4) * 444
    parts += [rectangle(x, y, 376, 428, '#111d33'), rectangle(x, y, 376, 4, accent)]
    parts.append(f'<g transform="translate({x + 68} {y + 26}) scale(1.32)" shape-rendering="crispEdges">{figure()}</g>')
    parts += [text(x + 20, y + 370, name, 22, accent), text(x + 20, y + 398, subtitle, 13, '#acbcd7', 500)]
parts += [text(44, 1020, 'Flat colour / separate limbs / bold silhouettes / theme through costume + props', 17, '#acbcd7', 500), '</svg>']
Path(__file__).with_name('appearance-preview.svg').write_text(''.join(parts))

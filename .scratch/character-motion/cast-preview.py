import copy
import importlib.util
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET

from PIL import Image, ImageChops


ROOT = Path(__file__).parent
module_spec = importlib.util.spec_from_file_location('power', ROOT / 'power-preview.py')
power = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(power)
dance, art = power.dance, power.dance.appearance
CAST = {
    'robocopy': {'name': 'ROBOCOPY', 'accent': '#c3a6ff', 'source': 'robocopy', 'parts':
                ['head'] * 4 + ['torso'] * 3 + ['left-arm', 'right-arm', 'left-leg', 'right-leg']},
    'luke': {'name': 'LUKE CELLWALKER', 'accent': '#69fbff', 'source': 'luke', 'parts':
             ['torso'] * 4 + ['head', 'right-arm', 'right-arm']},
    'zero': {'name': 'ZERO CELL', 'accent': '#dfff48', 'source': 'zero', 'parts':
             ['head'] * 4 + ['torso'] * 2 + ['keyboard'] * 3 + ['left-arm', 'right-arm']},
    'racer': {'name': 'SHEET RACER', 'accent': '#ff5bc9', 'source': 'racer', 'parts':
              ['helmet'] * 3 + ['torso'] * 2 + ['left-arm', 'right-arm', 'left-leg', 'right-leg'] + ['right-arm'] * 4},
    'spy': {'name': '0.08', 'accent': '#72f0ff', 'source': 'spy', 'parts':
            ['head', 'torso', 'torso', 'head', 'head', 'right-arm', 'right-arm', 'torso', 'torso']},
}
EXTRA_PIVOTS = {'keyboard': (88, 138), 'helmet': (90, 36)}


def rig(character):
    nodes = list(ET.fromstring('<g>' + getattr(art, CAST[character]['source'])() + '</g>'))
    parts = dance.BODY_PARTS + CAST[character]['parts']
    assert len(nodes) == len(parts), f'{character}: missing part association'
    layers = []
    for node, part in zip(nodes, parts):
        if part == 'legs':
            layers += [{'part': name, 'svg': art.silhouette(path, node.attrib['fill'])} for name, path in [
                ('left-leg', 'M58 152h26v54H58z'), ('right-leg', 'M100 152h26v54h-26z')]]
        else:
            layers.append({'part': part, 'svg': ET.tostring(node, encoding='unicode')})
    return layers


RIGS = {character: rig(character) for character in CAST}


def ability(name, kind, template_character, template_index, description, vertical=1, horizontal=1):
    authored = copy.deepcopy(power.ABILITIES[template_character][template_index])
    authored.update(name=name, kind=kind, description=description)
    for _, current in authored['frames']:
        current['y'] *= vertical
        current['x'] *= horizontal
    return authored


ABILITIES = {
    'robocopy': [
        ability('SQUARE SHOCKWAVE', 'squarewave', 'rhea', 5, 'Hydraulic jump-stomp launches square shockwaves', .8),
        ability('TRIPLE COPY', 'robotclones', 'nia', 4, 'Three mechanical copies punch, fire and snap back'),
        ability('SPREADSHEET SHIELD', 'riotshield', 'nia', 1, 'Armoured guard opens a shield and rams forward', .2),
        ability('MECHANICAL ORBIT', 'drones', 'nia', 2, 'Aerial gyro with orbiting cell drones'),
        ability('GRID LOCKDOWN', 'gridcage', 'nia', 5, 'Stomp locks a rising grid cage, then detonates', .1),
        ability('ROCKET HOP', 'jetboots', 'nia', 3, 'Twin jetboots, sky-high uppercut and blast landing'),
    ],
    'luke': [
        ability('DATA-BLADE SWEEP', 'bladeslash', 'rhea', 2, 'Broad blade combo launches a crescent shockwave'),
        ability('CELL LEVITATION', 'floatingcells', 'nia', 5, 'Lift cells telekinetically then scatter them'),
        ability('BLADE SPIN', 'sabercyclone', 'nia', 2, 'Double aerial blade rotation with luminous trails'),
        ability('HALO LANDING', 'haloslam', 'rhea', 5, 'High leap, blade landing and expanding floor halo'),
        ability('CELL-WAVE PUSH', 'forcewall', 'nia', 1, 'Double palm thrust launches a wall of cells'),
        ability('FORMULA ORBIT', 'formulaorbit', 'rhea', 4, 'Float inside formula symbols, then fling them outward'),
    ],
    'zero': [
        ability('GLYPH STORM', 'glyphstorm', 'rhea', 1, 'Keyboard solo erupts in flying glyph projectiles', .3),
        ability('KEYBOARD KICKFLIP', 'boardflip', 'nia', 0, 'High kick launches keyboard through a double flip'),
        ability('HEADPHONE HALO', 'soundhalo', 'nia', 5, 'Headphone charge releases expanding sound rings'),
        ability('CABLE PULSE', 'cables', 'rhea', 5, 'Ground punch sends electric cable arcs across the floor', .65),
        ability('EQUAL-SIGN SHUFFLE', 'equalshuffle', 'nia', 4, 'Dance-slide through exploding equal signs'),
        ability('BEHIND-THE-BACK CATCH', 'keyboardcatch', 'rhea', 0, 'Toss keyboard, somersault beneath it, catch and lock'),
    ],
    'racer': [
        ability('FULL-THROTTLE SPRINT', 'sprint', 'nia', 4, 'Turbo running-man dash with speed streaks'),
        ability('CHECKER DRIFT', 'drift', 'rhea', 3, 'Low sideways drift, neon tyre arc and checker trail', .08, 2),
        ability('HELMET SPIN', 'helmettoss', 'nia', 5, 'Toss spinning helmet while dancing under it', .25),
        ability('FINISH-LINE JUMP', 'finishjump', 'nia', 0, 'Aerial flip breaks a giant finish ribbon'),
        ability('ENGINE REV', 'engine', 'rhea', 1, 'Piston arm dance with enormous exhaust flames', .2),
        ability('VICTORY SKID', 'victoryskid', 'rhea', 5, 'Sliding power stop sprays sparks and victory flags', .15, 2),
    ],
    'spy': [
        ability('CUFFLINK PULSE', 'cufflink', 'nia', 1, 'Cufflink charge fires a bright gadget pulse'),
        ability('SPOTLIGHT TURN', 'spotlight', 'rhea', 0, 'Full aerial turn inside a sweeping spy spotlight'),
        ability('SIX-CARD FLICK', 'spycards', 'rhea', 2, 'Six razor-bright cards fan out and fade offscreen'),
        ability('DIAMOND DOSSIER', 'diamonds', 'nia', 5, 'Dossier opens and launches a fan of sparkling diamonds', .2),
        ability('SHIELD SLIDE', 'shieldslide', 'nia', 4, 'Low dance-slide behind a travelling energy shield', .15),
        ability('WATCH THIS GROWTH', 'watchchart', 'rhea', 1, 'Wrist laser builds a rising chart and fireworks', .2),
    ],
}


def configure_moves():
    for _, current in ABILITIES['zero'][1]['frames']:
        current['turn'] = 0
        current['left-leg'] = abs(current['left-leg'])
    for _, current in ABILITIES['zero'][0]['frames']:
        current['left-arm'] *= .3
        current['right-arm'] *= .3
    for index in [0, 1, 4, 5]:
        for progress, current in ABILITIES['racer'][index]['frames']:
            if 0 < progress < 1:
                current['turn'] = 25 if index == 0 else -25
    for _, current in ABILITIES['racer'][2]['frames']:
        current['left-leg'] *= .6
        current['right-leg'] *= .6


configure_moves()


def sample(character, authored, progress):
    if character == 'robocopy' and progress < 1:
        progress = round(progress * 28) / 28
    current = power.sample(authored, progress)
    current.update({'keyboard': 0, 'keyboard-x': 0, 'keyboard-y': 0,
                    'helmet': 0, 'helmet-x': 0, 'helmet-y': 0})
    if authored['kind'] in ['boardflip', 'keyboardcatch']:
        start, end = (.18, .82) if authored['kind'] == 'boardflip' else (.12, .86)
        flight = max(0, min(1, (progress - start) / (end - start)))
        current['keyboard-y'] = -150 * math.sin(math.pi * flight)
        current['keyboard-x'] = 35 * math.sin(math.tau * flight)
        current['keyboard'] = 720 * flight
    elif authored['kind'] == 'helmettoss':
        flight = max(0, min(1, (progress - .15) / .7))
        current['helmet-y'] = -80 * math.sin(math.pi * flight)
        current['helmet-x'] = 35 * math.sin(math.tau * flight)
        current['helmet'] = 720 * flight
    return current


def figure(character, current):
    layers = []
    for layer in RIGS[character]:
        part = layer['part']
        pivot_x, pivot_y = EXTRA_PIVOTS.get(part, dance.PIVOTS.get(part, (92, 140)))
        transform = f'translate({current.get(part + "-x", 0):.3f} {current.get(part + "-y", 0):.3f}) rotate({current.get(part, 0):.3f} {pivot_x} {pivot_y})'
        if part == 'helmet' and abs(current.get('helmet-y', 0)) < .001:
            transform = f'rotate({current.get("head", 0):.3f} 92 82) ' + transform
        layers.append(f'<g transform="{transform}">{layer["svg"]}</g>')
    return f'<g transform="translate({current.get("x", 0):.3f} {current.get("y", 0):.3f}) rotate({current.get("turn", 0):.3f} 92 140)" shape-rendering="crispEdges">{"".join(layers)}</g>'


def actor(character, current):
    return f'<g transform="translate(95 112) scale(.9)">{figure(character, current)}</g>'


def wrist_position(current):
    scanner_x, scanner_y = power.hand_position(current)
    combined_angle = math.radians(current['right-arm'] + current['turn'])
    scanner_to_wrist_distance = (74 - 45) * .9
    return (scanner_x - math.sin(combined_angle) * scanner_to_wrist_distance,
            scanner_y + math.cos(combined_angle) * scanner_to_wrist_distance)


def window(progress, start=.15, end=.85):
    return max(0, math.sin(math.pi * max(0, min(1, (progress - start) / (end - start)))))


def squares(x, y, age, colour):
    if not 0 <= age <= 1:
        return ''
    result = ''
    for index in range(4):
        size = 20 + 105 * age + index * 12
        result += power.opacity(f'<rect x="{x-size}" y="{y-size*.25}" width="{size*2}" height="{size*.5}" fill="none" stroke="{colour}" stroke-width="5"/>', (1 - age) * (1 - index * .15))
    return result


def orbiting_symbols(progress, colour, symbols, outward=False):
    result = ''
    radius = 65 + (max(0, progress - .55) * 440 if outward else 0)
    for index, symbol in enumerate(symbols):
        angle = math.tau * (progress + index / len(symbols))
        x, y = 190 + math.cos(angle) * radius, 195 + math.sin(angle) * radius * .65
        result += art.text(x - 10, y, symbol, 23, colour)
    return power.opacity(result, window(progress, .1, 1))


def effects(character, authored, progress, current):
    if progress >= 1:
        return ''
    kind, colour = authored['kind'], CAST[character]['accent']
    energy = window(progress)
    result = ''
    if kind in ['squarewave', 'jetboots', 'haloslam', 'cables', 'victoryskid']:
        trigger = .74 if kind == 'jetboots' else .53
        fade_duration = .24 if kind == 'jetboots' else .35
        age = (progress - trigger) / fade_duration
        result += squares(190, 315, age, colour) if kind == 'squarewave' else power.starburst(190, 315, age, colour, 130)
        if kind == 'jetboots':
            for x in [160, 210]:
                result += power.opacity(f'<path d="M{x-13} 220l13 105 13-105z" fill="#ff4ecb"/><path d="M{x-6} 220l6 75 6-75z" fill="#fff8ce"/>', window(progress, .18, .7))
        elif kind == 'haloslam':
            result += power.ring(190, 315, 25 + 180 * max(0, age), colour, max(0, 1 - age) if age >= 0 else 0, 8)
        elif kind == 'cables':
            for row in range(3):
                points = ' '.join(f'{20+i*28},{280+row*18+math.sin(i*2+progress*40)*12}' for i in range(14))
                result += power.opacity(f'<polyline points="{points}" stroke="{colour}" fill="none" stroke-width="4"/>', window(progress, .45, 1))
        elif kind == 'victoryskid':
            result += power.opacity('<path d="M30 325Q190 245 350 325M50 337Q190 270 330 337" stroke="#ff5bc9" stroke-width="7" fill="none"/>', energy)
    elif kind in ['robotclones', 'equalshuffle', 'sprint']:
        for delay in [.06, .12, .18]:
            result += power.opacity(actor(character, sample(character, authored, max(0, progress-delay))), energy * (.45 if kind == 'robotclones' else .2))
        if kind == 'robotclones':
            for index in range(3):
                result += power.projectile(100 + index * 65, 205, (progress - .24 - index * .12) / .35, colour)
        elif kind == 'equalshuffle':
            for index in range(6):
                result += power.opacity(art.text(25 + index * 58, 255 + math.sin(index + progress*12)*35, '=', 44, colour), energy)
        else:
            for index in range(7):
                result += power.opacity(art.rectangle((progress*600+index*47)%400-80, 100+index*28, 85, 4, colour), energy)
    elif kind in ['riotshield', 'shieldslide', 'gridcage']:
        if kind == 'gridcage':
            for index in range(6):
                result += power.opacity(art.rectangle(65+index*45, 320-240*energy, 5, 240*energy, colour), energy)
                result += power.opacity(art.rectangle(60, 80+index*47, 250, 4, colour), energy)
            result += power.starburst(190, 220, (progress-.65)/.32, colour, 150)
        else:
            x = 210 + current['x']*.9
            result += power.opacity(f'<path d="M{x} 100l70 25v85q0 75-70 100-70-25-70-100v-85z" fill="{colour}" fill-opacity=".15" stroke="{colour}" stroke-width="7"/>', energy)
            result += squares(x, 235, (progress-.58)/.4, colour)
    elif kind in ['drones', 'floatingcells', 'formulaorbit', 'diamonds']:
        if kind == 'drones':
            result += orbiting_symbols(progress, colour, ['▣']*5)
            result += squares(190, 315, (progress-.78)/.2, colour)
        elif kind == 'formulaorbit':
            result += orbiting_symbols(progress, colour, ['Σ', '=', 'FX', '+', '%', '$'], True)
        else:
            for index in range(6):
                angle = math.tau*(index/6+progress*.5)
                radius = 50 + max(0, progress-.5)*400
                x, y = 190+math.cos(angle)*radius, 200+math.sin(angle)*radius*.7
                shape = f'<rect x="{x-12}" y="{y-12}" width="24" height="24" fill="none" stroke="{colour}" stroke-width="4"/>'
                if kind == 'diamonds':
                    shape = f'<path d="M{x} {y-17}l17 17-17 20-17-20z" fill="{colour}"/>'
                result += power.opacity(shape, window(progress, .1, 1))
            result += power.starburst(190, 210, (progress-.58)/.38, colour, 95)
            if kind == 'diamonds':
                result += power.opacity('<path d="M150 260v-45h35l12 12h40v45z" fill="#4b6684" stroke="#72f0ff" stroke-width="3"/>', energy)
    elif kind in ['bladeslash', 'sabercyclone', 'forcewall']:
        if kind == 'forcewall':
            for index in range(6):
                age=(progress-.32-index*.025)/.55
                if 0 <= age <= 1:
                    x=200+age*310
                    result += power.opacity(f'<rect x="{x}" y="{100+index*30}" width="28" height="26" fill="{colour}"/>', 1-age)
        else:
            angle=progress*1080 if kind == 'sabercyclone' else -100+progress*270
            result += power.opacity(f'<g transform="rotate({angle} 190 200)"><path d="M90 200A100 100 0 0 1 290 200" fill="none" stroke="{colour}" stroke-width="14"/><path d="M95 200A95 95 0 0 1 285 200" fill="none" stroke="#fff8ce" stroke-width="4"/></g>', energy)
            if kind == 'bladeslash':
                result += power.projectile(230, 180, (progress-.36)/.55, colour, -.1)
    elif kind in ['glyphstorm', 'soundhalo', 'boardflip', 'keyboardcatch']:
        if kind == 'glyphstorm':
            for index, symbol in enumerate(['=', 'FX', '+', '{}', '#', '$', '%', '>']):
                age=(progress-.2-index*.035)/.5
                if 0 <= age <= 1:
                    result += power.opacity(art.text(160+age*320, 180+(index-3.5)*age*36, symbol, 27, colour), 1-age)
        elif kind == 'soundhalo':
            for index in range(4):
                age=(progress-.24-index*.1)/.4
                if 0 <= age <= 1:
                    result += power.opacity(f'<circle cx="190" cy="165" r="{20+age*160}" fill="none" stroke="{colour}" stroke-width="6"/>', 1-age)
        else:
            result += power.ring(190, 170, 105, colour, energy*.5)
            result += power.starburst(190, 245, (progress-.8)/.18, colour, 90)
    elif kind in ['drift', 'finishjump', 'engine', 'helmettoss']:
        if kind == 'engine':
            for index in range(4):
                x=60+index*40
                result += power.opacity(f'<path d="M{x} 300l-35-70 10 45-55-20 60 70z" fill="{colour}"/>', energy)
            result += power.starburst(90, 280, (progress-.62)/.35, '#ffce49', 100)
        elif kind == 'helmettoss':
            result += power.ring(190, 140, 110, colour, energy)
        else:
            for index in range(10):
                x=20+index*38
                y=215 if kind=='finishjump' else 320+math.sin(index*.5+progress*5)*15
                result += power.opacity(art.rectangle(x, y, 37, 18, '#f8f0df' if index%2==0 else '#333d58'), energy)
            result += power.starburst(190, 300, (progress-.7)/.28, colour, 120)
    elif kind in ['cufflink', 'spycards', 'spotlight', 'watchchart']:
        if kind == 'cufflink':
            hand_x,hand_y=wrist_position(power.sample(authored,.36))
            result += power.projectile(hand_x, hand_y, (progress-.36)/.55, colour)
            result += power.ring(hand_x, hand_y, 40+progress*40, colour, energy)
        elif kind == 'spycards':
            for index in range(6):
                result += power.projectile(235,195,(progress-.28-index*.035)/.55,'#e6ff71',(index-2.5)*.22,True)
        elif kind == 'spotlight':
            result += power.opacity('<path d="M190 30L30 325h320z" fill="#72f0ff" fill-opacity=".12"/>', energy)
            result += power.ring(190,320,150,colour,energy,7)
        else:
            hand_x,hand_y=wrist_position(current)
            growth=max(0,min(1,(progress-.25)/.4))
            for index in range(5):
                height=(25+index*32)*growth
                result += power.opacity(art.rectangle(185+index*33,310-height,22,height,colour),energy)
            result += power.opacity(f'<path d="M{hand_x} {hand_y}L350 {310-160*growth}" stroke="{colour}" stroke-width="5"/>',energy)
            result += power.starburst(340,150,(progress-.65)/.32,'#ff4ecb',80)
    return result


def save_preview(name, images):
    palette_samples=Image.new('RGB',(images[0].width,images[0].height*4))
    for index,frame in enumerate([images[0],images[12],images[24],images[32]]):
        palette_samples.paste(frame,(0,index*frame.height))
    palette=palette_samples.quantize(colors=160)
    images=[frame.quantize(palette=palette,dither=Image.Dither.NONE) for frame in images]
    path=dance.OUTPUT/name
    images[0].save(path,save_all=True,append_images=images[1:],duration=50,loop=0,disposal=2,optimize=False)
    print(path)


def signature_preview(character):
    images=[]
    for frame in range(60):
        progress=min(1,frame/40)
        content=art.rectangle(0,0,1200,920,'#080f20')+art.text(20,34,CAST[character]['name']+' / SIGNATURE POWER MOVES',26,'#f0f5ff')
        for index,authored in enumerate(ABILITIES[character]):
            x,y=12+(index%3)*396,58+(index//3)*424
            current=sample(character,authored,progress)
            stage=art.rectangle(0,0,384,350,'#111d33')+power.ring(190,320,65,'#63708e',.5,2)
            stage+=actor(character,current)+effects(character,authored,progress,current)
            content+=f'<svg x="{x}" y="{y}" width="384" height="350" overflow="hidden">{stage}</svg>'
            content+=art.text(x+12,y+379,authored['name'],19,CAST[character]['accent'])
            content+=art.text(x+12,y+402,authored['kind'].upper(),12,'#a5b7d7',500)
        images.append(dance.render(dance.document(content,1200,920),1200,920))
    save_preview(character+'-powers.gif',images)


def ordinary_preview():
    images=[]
    for frame in range(160):
        action=['idle','input','success','miss'][frame//40]
        seconds=(frame%40)/20
        if action=='input':seconds%=.5
        content=art.rectangle(0,0,1200,410,'#080f20')+art.text(20,34,'FIVE CHARACTERS / '+action.upper(),24,'#f0f5ff')
        for index,character in enumerate(CAST):
            current=dance.dance_pose(character,action,seconds)
            if character=='robocopy':
                current={key:round(value/5)*5 for key,value in current.items()}
            elif character=='racer':current['turn']*=1.5
            elif character=='zero':current['y']*=1.3
            x=8+index*240
            content+=art.rectangle(x,55,232,340,'#111d33')
            content+=f'<g transform="translate({x+35} 110) scale(.86)">{figure(character,current)}</g>'
            content+=art.text(x+12,375,CAST[character]['name'],16,CAST[character]['accent'])
        images.append(dance.render(dance.document(content,1200,410),1200,410))
    save_preview('remaining-ordinary.gif',images)


if __name__=='__main__':
    for character in CAST:
        background=art.rectangle(0,0,180,250,'#080f20')
        original=getattr(art,CAST[character]['source'])()
        expected=dance.render(dance.document(background+f'<g shape-rendering="crispEdges">{original}</g>',180,250),180,250)
        actual=dance.render(dance.document(background+figure(character,{}),180,250),180,250)
        assert ImageChops.difference(expected,actual).getbbox() is None,character+' neutral changed'
        for authored in ABILITIES[character]:
            blank=art.rectangle(0,0,384,350,'#111d33')
            actual=dance.render(dance.document(blank+effects(character,authored,1,sample(character,authored,1)),384,350),384,350)
            assert ImageChops.difference(actual,Image.new('RGB',(384,350),'#111d33')).getbbox() is None,authored['name']+' effect did not clear'
    (ROOT/'cast-choreography.json').write_text(json.dumps({'moveSeconds':2,'cast':CAST,'pivots':EXTRA_PIVOTS,'rigs':RIGS,'abilities':ABILITIES},indent=2)+'\n')
    for character in CAST:signature_preview(character)
    ordinary_preview()
    print('Five approved neutral figures match exactly; thirty effects clear before rest.')

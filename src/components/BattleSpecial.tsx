import type { CSSProperties } from 'react';
import { characters, type CharacterId } from '../presentation/character';
import { attackFrame, extensions, type Shape } from '../presentation/battle-effects';
function Payload({shape}:{shape:Shape}) {
 switch(shape) {
 case 'shockwave': return <>{[0,1,2,3].map(i=><rect key={i} x={28+i*14} y={26+i*10} width={172-i*28} height={148-i*20} transform={`rotate(${i%2?12:-12} 114 100)`}/>)}<path d="M0 170h240M25 185h180"/></>;
 case 'blade':return <><path d="M60 12 Q222 28 210 100 Q222 172 60 188 Q148 139 160 100 Q148 61 60 12Z" fill="currentColor" fillOpacity=".24"/><path d="M35 22Q185 100 35 178M10 40Q135 100 10 160"/><path d="M192 68l35 32-35 32" stroke="white"/></>;
 case 'net':return <><path d="M30 35L190 10 235 155 55 192Z" fill="currentColor" fillOpacity=".12"/>{[0,1,2,3,4,5].map(i=><g key={i}><path d={`M${30+i*32} ${35-i*5}L${55+i*36} ${192-i*7}`}/><path d={`M${30+i*5} ${35+i*31}L${190+i*9} ${10+i*29}`}/></g>)}{[[30,35],[190,10],[235,155],[55,192]].map(([x,y])=><rect key={x} x={x-7} y={y-7} width="14" height="14" fill="white"/>)}</>;
 case 'rocket':return <><path d="M35 65H145L225 100 145 135H35L60 100Z" fill="currentColor" fillOpacity=".55"/><path d="M105 65L65 20 155 65M105 135L65 180 155 135" fill="currentColor"/><path d="M60 100L5 65 25 100 5 135Z" fill="white"/><circle cx="160" cy="100" r="15" stroke="white"/><path d="M0 35h70M0 165h70"/></>;
 case 'beam':return <><path d="M0 75h195l40 25-40 25H0" fill="currentColor" fillOpacity=".3"/><path d="M0 100h235" stroke="white" strokeWidth="13"/><path d="M20 55l165 10M20 145l165-10M65 40l110 10M65 160l110-10"/></>;
 case 'cards':return <>{Array.from({length:6},(_,i)=><g key={i} transform={`translate(${70+i%3*43} ${30+Math.floor(i/3)*95}) rotate(${i*14-30} 20 28)`}><rect width="35" height="55" fill="currentColor" fillOpacity=".3"/><path d="M5 10h25M5 18h20M5 41h25" stroke="white"/></g>)}<path d="M0 70h55M10 100h40M0 130h55"/></>;
 case 'storm':return <>{Array.from({length:16},(_,i)=><path key={i} d={`M${20+(i*41)%190} ${(i*29)%180}l-22 30`} stroke={i%3===0?'white':'currentColor'} strokeWidth={4+i%4}/>)}<path d="M20 130L200 65 160 150"/></>;
 case 'skyline':return <>{[45,85,25,110,65,95,40].map((height,i)=><rect key={i} x={14+i*30} y={170-height} width="24" height={height} fill="currentColor" fillOpacity=".28"/>)}<path d="M0 175h240M20 100L70 50l30 15 30-50 30 40 50-10" stroke="white"/></>;
 case 'fault':return <><path d="M5 175l45-32-18-17 60-35-20-15 73-48 20 47-30 16 45 12-5 28 55 42" fill="currentColor" fillOpacity=".2"/><path d="M0 180l70-20-10-25 65-22-15-30 70-40M95 170l50-30 30 20 60-45" stroke="white"/></>;
 case 'clones':return <>{[0,1,2].map(i=><g key={i} transform={`translate(${20+i*65} ${45-i*10})`} opacity={.4+i*.3}><rect x="18" width="32" height="28"/><path d="M10 40h50v55H10zM0 45h10v35H0M60 45h20v15H60M14 95v45M50 95v45" fill="currentColor" fillOpacity=".25"/><path d="M20 10h25M75 30l30 20-30 20" stroke="white"/></g>)}</>;
 case 'shield':return <><path d="M70 15L200 40 220 100 185 170 70 190 95 100Z" fill="currentColor" fillOpacity=".22"/>{[0,1,2].map(i=><path key={i} d={`M${85+i*30} 30L${110+i*30} 100 ${85+i*30} 175`}/>)}<path d="M5 60h65M0 100h75M5 140h65" stroke="white"/></>;
 case 'orbit':return <><ellipse cx="130" cy="100" rx="95" ry="35" transform="rotate(-40 130 100)"/><ellipse cx="130" cy="100" rx="95" ry="35" transform="rotate(40 130 100)"/><circle cx="130" cy="100" r="48"/><path d="M90 100h80M130 60v80" stroke="white"/>{[0,1,2,3].map(i=><rect key={i} x={60+i*38} y={i%2?40:140} width="19" height="19" fill="currentColor"/>)}</>;
 case 'cells':return <>{Array.from({length:9},(_,i)=><g key={i} transform={`translate(${30+i%3*60} ${15+Math.floor(i/3)*58}) rotate(${i%2?14:-14} 22 20)`}><rect width="44" height="38" fill="currentColor" fillOpacity=".25"/><path d="M5 12h32M5 24h20" stroke="white"/></g>)}</>;
 case 'symbols':return <>{['=','∑','+','×','$','ƒ','()'].map((t,i)=><text key={i} x={20+i%4*55} y={65+Math.floor(i/4)*95} fontSize={44+i%3*7} fill={i%2?'white':'currentColor'} strokeWidth="1">{t}</text>)}</>;
 case 'keyboard':return <><g transform="rotate(-15 120 100)"><rect x="30" y="45" width="175" height="100" fill="currentColor" fillOpacity=".3"/>{Array.from({length:21},(_,i)=><rect key={i} x={40+i%7*23} y={58+Math.floor(i/7)*25} width="15" height="15" stroke="white" strokeWidth="2"/>)}</g><path d="M5 35l30 10M0 110l25-5M15 165l25-15"/></>;
 case 'sound':return <>{[0,1,2,3,4].map(i=><ellipse key={i} cx={45+i*34} cy="100" rx={15+i*3} ry={30+i*13} opacity={.4+i*.15}/>)}<path d="M0 100h230" stroke="white" strokeWidth="2"/></>;
 case 'cable':return <><path d="M0 160L35 105l25 45 30-100 30 90 30-105 35 85 25-40 30 55" stroke="white"/><path d="M0 180L45 140l25 30 40-50 25 60 45-60 60 30M0 190h240"/></>;
 case 'checker':return <>{Array.from({length:24},(_,i)=><rect key={i} x={i%6*37+8} y={Math.floor(i/6)*32+40+(i%3)*5} width="30" height="26" fill={i%2?'white':'currentColor'} opacity={.25+i%4*.18} stroke="none"/>)}<path d="M0 180h220M30 24h180"/></>;
 case 'flame':return <><path d="M0 100L60 60l-10 30L130 15l-15 50 75-30-20 40 65 25-65 25 20 40-75-30 15 50-80-75 10 30Z" fill="currentColor" fillOpacity=".45"/><path d="M40 100l90-40-15 30 75 10-75 10 15 30Z" fill="white"/></>;
 case 'diamonds':return <>{Array.from({length:7},(_,i)=><path key={i} d="M0-25L20 0 0 30-20 0Z" transform={`translate(${35+i%4*52} ${55+Math.floor(i/4)*85})`} fill="currentColor" fillOpacity=".3"/>)}<path d="M0 100h30M10 25l25 10M10 170l25-10" stroke="white"/></>;
 case 'chart':return <><path d="M15 175V20M15 175h210"/>{[45,80,125,155].map((h,i)=><rect key={i} x={40+i*44} y={175-h} width="28" height={h} fill="currentColor" fillOpacity=".3"/>)}<path d="M15 150L75 110l40 15L210 15l-4 40M210 15l-42 8" stroke="white"/></>;
 case 'pulse':return <><circle cx="135" cy="100" r="65"/><circle cx="135" cy="100" r="42"/><path d="M135 5v50M135 145v50M40 100h50M180 100h55M65 30l35 35M175 135l35 35M65 170l35-35M175 65l35-35"/><circle cx="135" cy="100" r="15" fill="white"/></>;
 }
 const unhandled: never = shape;
 throw new Error(`Unhandled battle payload: ${unhandled}`);
}

export interface BattleEffect {
  id: number; side: 0 | 1; damage: number; start: number;
  characterId: CharacterId; signatureIndex?: number; callout?: string;
}
export function BattleSpecial({ effect, age }: { effect: BattleEffect; age: number }) {
  const extension = effect.signatureIndex === undefined ? undefined : extensions[effect.characterId][effect.signatureIndex];
  const frame = attackFrame(age, extension?.launch);
  if (frame.done) return null;
  const target = effect.side === 0 ? 75 : 25;
  const x = effect.side === 0 ? 25 + frame.progress * 50 : 75 - frame.progress * 50;
  return <div className={`battle-effect from-${effect.side}`} style={{ '--power': characters[effect.characterId].accent } as CSSProperties} aria-hidden="true" data-move={effect.signatureIndex === undefined ? undefined : characters[effect.characterId].signatures[effect.signatureIndex].name}>
    {!extension && frame.flying && <div className="battle-normal-shot" style={{ left: `${x}%`, transform: `translate(-50%,-50%) rotate(${effect.side === 1 ? 180 : 0}deg)` }} />}
    {extension && frame.flying && <div className={`battle-payload shape-${extension.shape}`} style={{ left: `${x}%`, transform: `translate(-50%,-50%) scale(${.45 + frame.progress * .8})` }}><svg viewBox="0 0 240 200" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="miter" style={{ transform: effect.side === 1 ? 'rotate(180deg)' : undefined }}><Payload shape={extension.shape} /></svg></div>}
    {frame.contact && <div className="battle-contact" style={{ left: `${target}%` }}>
      <i className={extension ? "battle-impact" : "battle-normal-impact"} />
      {extension && <><strong className="battle-callout">{effect.callout}</strong></>}
      <b className={`battle-damage${extension ? ' special' : ''}`}>−{effect.damage}</b>
    </div>}
  </div>;
}

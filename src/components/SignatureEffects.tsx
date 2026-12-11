import type { SignatureMove } from '../presentation/character';

export function SignatureEffects({ move }: { move: SignatureMove }) {
  return <svg className="signature-effects" viewBox="0 0 180 250" data-motif={move.motif} aria-hidden="true">
    {move.motif === 'cell' && <g className="effect-cells">{[0, 1, 2].map(i => <g key={i} transform={`translate(${26 + i * 44} ${25 + i * 7})`}><rect width="30" height="24" /><path d="M0 8h30M0 16h30M15 0v24" /></g>)}</g>}
    {move.motif === 'arc' && <g className="effect-sweep"><path d="M15 160Q10 20 155 65Q35 40 15 160" /><path d="M22 170Q50 222 165 118" /></g>}
    {move.motif === 'keyboard' && <g className="effect-keyboard" transform="translate(35 125) rotate(-20)"><rect width="110" height="28" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 11} 0v28`} />)}<path d="M0 14h110" /></g>}
    {move.motif === 'trail' && <g className="effect-trail">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={10 + (i % 6) * 26} y={210 + Math.floor(i / 6) * 14} width="13" height="12" />)}</g>}
    {move.motif === 'crown' && <path className="effect-rise" d="M50 45V20l22 15L90 8l18 27 22-15v25z" />}
    {move.motif === 'echo' && <g className="effect-copy">{[0, 1, 2].map(i => <path key={i} d={`M${20 + i * 25} 45h70v135h-70z`} />)}</g>}
    {move.motif === 'scan' && <g className="effect-scan"><path d="M25 175L150 30v160z" /><path d="M90 95h65M65 125h90M40 155h115" /></g>}
    {move.motif === 'rain' && <g className="effect-rain">{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${12 + i * 14} ${10 + (i % 4) * 30}v${18 + (i % 3) * 8}`} />)}</g>}
    {move.motif === 'skyline' && <g className="effect-rise"><path d="M8 100V65h20V42h22v58h18V20h24v80h17V48h22v52h18V70h22v30" /><path d="M8 105h163M74 30h12M74 42h12M74 54h12M32 53h13M32 66h13M115 58h12" /></g>}
    {move.motif === 'file' && <g className="effect-stamp"><path d="M40 90h40l10 12h50v60H40z" /><path d="M65 130l15 14 35-30" /></g>}
    {move.motif === 'shield' && <g className="effect-shield"><path d="M90 38l60 25v65q0 45-60 70-60-25-60-70V63z" /><path d="M50 85h80M50 110h80M50 135h80M70 70v90M110 70v90" /></g>}
    {move.motif === 'orbit' && <g className="effect-orbit"><ellipse cx="90" cy="115" rx="76" ry="35" />{[20, 90, 150].map((x, i) => <rect key={x} x={x - 9} y={i === 1 ? 75 : 123} width="18" height="15" />)}</g>}
    {move.motif === 'target' && <g className="effect-stamp"><path d="M35 95V70h25M120 70h25v25M145 150v25h-25M60 175H35v-25" /><rect x="55" y="95" width="70" height="50" /><path d="M65 120l15 15 35-30" /></g>}
    {move.motif === 'exhaust' && <g className="effect-exhaust"><path d="M50 192l-8 45 20-15 2 20 15-50M110 192l-8 45 20-15 2 20 15-50" /></g>}
    {move.motif === 'halo' && <g className="effect-halo"><ellipse cx="90" cy="220" rx="75" ry="20" /><ellipse cx="90" cy="220" rx="55" ry="12" /></g>}
    {move.motif === 'wave' && <g className="effect-wave">{[0, 1, 2].map(i => <g key={i} transform={`translate(${20 + i * 45} ${95 - i * 15}) scale(${.5 + i * .3})`}><rect width="35" height="40" /><path d="M0 14h35M0 28h35M18 0v40" /></g>)}</g>}
    {move.motif === 'ribbon' && <g className="effect-finish"><path d="M10 80l160-20v30L10 110zM10 80v130M170 60v150" />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${10 + i * 26} ${80 - i * 3}l15-2v15l-15 2z`} />)}</g>}
    {move.motif === 'diamonds' && <g className="effect-fan">{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${25 + i * 32} ${40 + Math.abs(2 - i) * 22}l16 20-16 20-16-20z`} />)}</g>}
    {move.motif === 'chart' && <g className="effect-chart"><path d="M30 140h120M40 140v-20h20v20M75 140v-45h20v45M110 140V65h20v75M35 100l95-65M110 35h20v20" /></g>}

  </svg>;
}

import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ScriptedSheet, WorkbookRibbon } from './App';
import { InputHints } from './components/InputHints';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { GAME_PROMPTS } from './game/content';
import { createRound } from './game/round';
import './styles.css';
import './layout-lab.css';

type PanelId = 'sheet' | 'ribbon' | 'prompt' | 'keys' | 'score' | 'avatar';
type Rectangle = { x: number; y: number; width: number; height: number };
type Layout = Record<PanelId, Rectangle>;
const panels: { id: PanelId; label: string }[] = [
  { id: 'sheet', label: 'Sheet + formula bar' }, { id: 'ribbon', label: 'Ribbon' },
  { id: 'prompt', label: 'Task + instructions' }, { id: 'keys', label: 'Required keys' },
  { id: 'score', label: 'Score + clock' }, { id: 'avatar', label: 'Avatar' },
];
const presets: { name: string; rectangles: number[][] }[] = [
  { name: 'A · Compact split', rectangles: [[.03,.23,.48,.68],[.03,.07,.48,.12],[.54,.08,.28,.20],[.54,.33,.28,.35],[.85,.07,.12,.29],[.85,.44,.12,.45]] },
  { name: 'B · Wide workbook', rectangles: [[.04,.23,.69,.43],[.04,.07,.69,.12],[.04,.73,.27,.21],[.34,.73,.39,.21],[.78,.07,.18,.28],[.78,.42,.18,.48]] },
  { name: 'C · Input above sheet', rectangles: [[.23,.63,.53,.31],[.23,.47,.53,.12],[.26,.07,.47,.14],[.26,.26,.47,.16],[.03,.10,.17,.27],[.79,.42,.18,.48]] },
  { name: 'D · Sheet right', rectangles: [[.38,.24,.58,.68],[.38,.07,.58,.13],[.04,.08,.30,.17],[.04,.31,.30,.24],[.04,.61,.30,.12],[.11,.77,.16,.20]] },
];
const samples = [
  { id: 'percentage-format', label: 'Short chord' },
  { id: 'accounting-format', label: 'Ribbon dropdown', progress: 4 },
  { id: 'xlookup-rate', label: 'XLOOKUP + arguments', progress: 8 },
];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
function presetLayout(index: number, width: number, height: number): Layout {
  return Object.fromEntries(panels.map(({ id }, panel) => {
    const [x, y, w, h] = presets[index].rectangles[panel];
    return [id, { x: Math.round(x * width), y: Math.round(y * height), width: Math.round(w * width), height: Math.round(h * height) }];
  })) as Layout;
}
function Workshop() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [layout, setLayout] = useState<Layout>(() => presetLayout(0, window.innerWidth, window.innerHeight));
  const [preset, setPreset] = useState(0);
  const [selected, setSelected] = useState<PanelId>('keys');
  const [sampleIndex, setSampleIndex] = useState(2);
  const [snap, setSnap] = useState(true);
  const [clean, setClean] = useState(false);
  const [focus, setFocus] = useState(false);
  const [scale, setScale] = useState(1);
  const [output, setOutput] = useState('');
  const [note, setNote] = useState('');
  const workspace = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: PanelId; mode: 'move' | 'resize'; startX: number; startY: number; rectangle: Rectangle } | null>(null);
  const sample = samples[sampleIndex];
  const state = useMemo(() => {
    const prompt = GAME_PROMPTS.find(prompt => prompt.id === sample.id)!;
    const initial = createRound({ prompts: [prompt] });
    return { ...initial, phase: 'playing' as const, acceptedKeys: prompt.keys.slice(0, sample.progress ?? 0).map(key => key.code) };
  }, [sample]);

  useLayoutEffect(() => {
    const element = workspace.current!;
    const fit = () => setScale(Math.min(1, (element.clientWidth - 32) / size.width, (element.clientHeight - 32) / size.height));
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    fit();
    return () => observer.disconnect();
  }, [size]);

  const changeRectangle = (id: PanelId, next: Rectangle) => {
    const width = clamp(next.width, 140, size.width);
    const height = clamp(next.height, 65, size.height - 24);
    setLayout(current => ({ ...current, [id]: { width, height, x: clamp(next.x, 0, size.width - width), y: clamp(next.y, 24, size.height - height) } }));
  };
  const beginDrag = (event: ReactPointerEvent, id: PanelId, mode: 'move' | 'resize') => {
    event.preventDefault();
    setSelected(id);
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id, mode, startX: event.clientX, startY: event.clientY, rectangle: layout[id] };
  };
  const moveDrag = (event: ReactPointerEvent) => {
    if (!drag.current) return;
    const { id, mode, startX, startY, rectangle } = drag.current;
    const grid = snap ? 8 : 1;
    const dx = Math.round((event.clientX - startX) / scale / grid) * grid;
    const dy = Math.round((event.clientY - startY) / scale / grid) * grid;
    changeRectangle(id, mode === 'move' ? { ...rectangle, x: rectangle.x + dx, y: rectangle.y + dy } : { ...rectangle, width: rectangle.width + dx, height: rectangle.height + dy });
  };
  const applyPreset = (index: number) => { setPreset(index); setLayout(presetLayout(index, size.width, size.height)); };
  const resizeCanvas = (width: number, height: number) => {
    setLayout(current => Object.fromEntries(panels.map(({ id }) => [id, {
      x: Math.round(current[id].x * width / size.width), y: Math.round(current[id].y * height / size.height),
      width: Math.round(current[id].width * width / size.width), height: Math.round(current[id].height * height / size.height),
    }])) as Layout);
    setSize({ width, height });
  };
  const exportLayout = () => {
    setOutput(JSON.stringify({ kind: 'cellrush-layout-lab', version: 1, viewport: size, startingPreset: presets[preset].name, sample: sample.label, panels: layout, note }, null, 2));
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'cellrush-layout.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const rectangle = layout[selected];

  return <div className={`workshop${clean ? ' clean-preview' : ''}${focus ? ' focus-preview' : ''}`}>
    <header className="lab-header">
      <div><h1>Layout workshop</h1><p>Real game components. No gameplay. Drag a blue label; resize from its bottom-right corner.</p></div>
      <div className="lab-toolbar">
        <label>Start from <select value={preset} onChange={event => applyPreset(Number(event.target.value))}>{presets.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}</select></label>
        <button onClick={() => applyPreset(preset)}>Reset arrangement</button>
        <label>Canvas <select value={`${size.width}x${size.height}`} onChange={event => { const [w,h] = event.target.value.split('x').map(Number); resizeCanvas(w,h); }}>
          <option value={`${window.innerWidth}x${window.innerHeight}`}>My full window ({window.innerWidth} × {window.innerHeight})</option>
          <option value="1366x768">Laptop · 1366 × 768</option><option value="1920x1080">Monitor · 1920 × 1080</option>
        </select></label>
        <label>Sample <select value={sampleIndex} onChange={event => setSampleIndex(Number(event.target.value))}>{samples.map((item,index) => <option key={item.id} value={index}>{item.label}</option>)}</select></label>
        <label><input type="checkbox" checked={snap} onChange={event => setSnap(event.target.checked)} /> Snap 8px</label>
      </div>
      <div className="lab-toolbar inspector">
        <label>Panel <select value={selected} onChange={event => setSelected(event.target.value as PanelId)}>{panels.map(panel => <option key={panel.id} value={panel.id}>{panel.label}</option>)}</select></label>
        {(['x','y','width','height'] as const).map(property => <label key={property}>{property}<input type="number" value={rectangle[property]} step={8} onChange={event => { if (event.target.value !== '') changeRectangle(selected, { ...rectangle, [property]: Number(event.target.value) }); }} /></label>)}
        <input className="layout-note" aria-label="Layout notes" placeholder="Optional: what feels better?" value={note} onChange={event => setNote(event.target.value)} />
      </div>
    </header>
    <div className="preview-controls">
      <label><input type="checkbox" checked={clean} onChange={event => setClean(event.target.checked)} /> Hide editing guides</label>
      <button onClick={() => setFocus(value => !value)}>{focus ? 'Back to editor' : 'Larger preview'}</button>
      <button className="export-button" onClick={exportLayout}>Export this layout</button>
      <span>{size.width} × {size.height} · shown at {Math.round(scale * 100)}%</span>
    </div>
    <div className="lab-workspace" ref={workspace}>
      <div className="canvas-wrapper" style={{ width: size.width * scale, height: size.height * scale }}>
        <div className="layout-canvas arena" style={{ width: size.width, height: size.height, transform: `scale(${scale})` }}>
          <div className="lab-brand">Excel<span>Reloaded</span><small>LAYOUT STUDY / STATIC SCENE</small></div>
          {panels.map(({ id, label }) => <section key={id} className={`lab-piece${selected === id ? ' selected-piece' : ''}`} data-panel={id} style={{ left: layout[id].x, top: layout[id].y, width: layout[id].width, height: layout[id].height }} aria-label={label}>
            <button className="drag-label" onPointerDown={event => beginDrag(event,id,'move')} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onKeyDown={event => {
              const directions: Record<string, number[]> = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
              if (!directions[event.key]) return;
              event.preventDefault(); const [x,y] = directions[event.key]; const amount = event.shiftKey ? 32 : 8;
              changeRectangle(id, { ...layout[id], x: layout[id].x + x * amount, y: layout[id].y + y * amount });
            }}>{label}</button>
            <div className="lab-content" inert>
              {id === 'sheet' && <ScriptedSheet state={state} completed={false} />}
              {id === 'ribbon' && <WorkbookRibbon state={state} completed={false} />}
              {id === 'prompt' && <section className="command-panel"><div className="eyebrow">YOUR MOVE / {state.prompt.kind === 'chord' ? 'HOLD TOGETHER' : 'FOLLOW IN ORDER'}</div><h2>{state.prompt.title}</h2><p className="input-instruction">{state.prompt.instruction}</p></section>}
              {id === 'keys' && <section className="command-panel"><InputHints prompt={state.prompt} acceptedKeys={state.acceptedKeys} heldCodes={[]} blockedCodes={[]} completed={false} /><div className="prompt-deadline"><div style={{ transform: 'scaleX(.7)' }} /></div><p className="deadline-label">EXECUTION WINDOW · LEVEL 2</p></section>}
              {id === 'score' && <section className="score-panel"><div className="score-label">SCORE</div><div className="score-total">2,840,000</div><div className="round-stats"><div><span>STREAK / MULTI</span><strong>12 / 3×</strong></div><div><span>ROUND</span><strong className="round-clock">0:48</strong></div></div></section>}
              {id === 'avatar' && <ArcadeAvatar action="idle" actionId={0} award={0} streak={12} reducedEffects paused />}
            </div>
            <button className="resize-handle" aria-label={`Resize ${label}`} title="Drag to resize, or use the width/height fields" onPointerDown={event => beginDrag(event,id,'resize')} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>◢</button>
          </section>)}
        </div>
      </div>
    </div>
    {output && <div className="export-backdrop"><section className="export-dialog" role="dialog" aria-modal="true" aria-label="Export layout"><h2>Send this layout back to me</h2><p>Download the JSON and attach it in chat, or copy/paste the text.</p><textarea readOnly value={output} aria-label="Layout JSON" onFocus={event => event.target.select()} /><div><button onClick={download}>Download JSON</button><button onClick={() => setOutput('')}>Close</button></div></section></div>}
  </div>;
}
createRoot(document.getElementById('root')!).render(<Workshop />);

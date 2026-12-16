import { useEffect, useReducer, useRef, type CSSProperties } from 'react';
import { createTop100Flow, matchingCountries, top100FlowReducer } from '../game/top100-flow';
import type { CharacterId } from '../game/character-selection';
import type { AcceptedResult, LeaderboardSnapshot } from '../shared/results-contract';
import { ResultsServiceError, type createResultsClient } from '../presentation/shared-results';
import { Branding } from './Branding';
import { ArcadeAvatar } from './ArcadeAvatar';

const countries = new Intl.DisplayNames(['en'], { type: 'region' });
const qualificationReaction = { action: 'milestone', id: 1, signatureIndex: 0 } as const;

export function Top100Qualification({ client, receipt, characterId, onComplete, onNamed }: {
  client: ReturnType<typeof createResultsClient>; receipt: AcceptedResult; characterId: CharacterId;
  onComplete(heldCodes: string[]): void; onNamed(snapshot: LeaderboardSnapshot, heldCodes: string[]): void;
}) {
  const [flow, dispatch] = useReducer(top100FlowReducer, undefined, createTop100Flow);
  const dialog = useRef<HTMLDialogElement>(null);
  const initialsInput = useRef<HTMLInputElement>(null);
  const countryInput = useRef<HTMLInputElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const completed = useRef(false);
  const pending = useRef<{ id: number; promise: Promise<LeaderboardSnapshot> } | null>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  useEffect(() => {
    if (flow.phase !== 'complete' || completed.current) return;
    completed.current = true;
    if (flow.board) onNamed(flow.board, flow.heldCodes);
    else onComplete(flow.heldCodes);
  }, [flow.phase, flow.board, flow.heldCodes, onComplete, onNamed]);
  useEffect(() => {
    if (flow.phase === 'saving') { dialog.current?.focus(); return; }
    if (flow.phase !== 'naming') return;
    if (flow.terminal) { dialog.current?.focus(); return; }
    if (flow.stage === 'initials') { initialsInput.current?.focus(); initialsInput.current?.select(); }
    if (flow.stage === 'country') {
      const input = countryInput.current;
      input?.focus(); input?.setSelectionRange(input.value.length, input.value.length);
    }
    if (flow.stage === 'continue') continueButton.current?.focus();
  }, [flow.phase, flow.stage, flow.terminal]);
  useEffect(() => {
    if (flow.phase !== 'saving' || !flow.country || !receipt.editCapability) return;
    let current = true;
    const id = flow.requestId;
    if (pending.current?.id !== id) pending.current = { id, promise: client.name(receipt.id, receipt.editCapability, flow.initials, flow.country) };
    void pending.current.promise.then(board => {
      if (current) dispatch({ type: 'saved', requestId: id, board });
    }).catch(error => {
      if (current) dispatch({ type: 'failed', requestId: id, message: error instanceof Error ? error.message : 'Could not publish. Press Enter to retry.',
        terminal: error instanceof ResultsServiceError && [403, 409, 410, 429].includes(error.status) });
    });
    return () => { current = false; };
  }, [flow.phase, flow.requestId, flow.initials, flow.country, client, receipt.id, receipt.editCapability]);
  useEffect(() => {
    const release = (event: KeyboardEvent) => dispatch({ type: 'keyUp', code: event.code });
    const clear = () => dispatch({ type: 'blur' });
    const visibility = () => { if (document.hidden) clear(); };
    window.addEventListener('keyup', release);
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', visibility);
    return () => { window.removeEventListener('keyup', release); window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  useEffect(() => {
    if (flow.phase !== 'celebration') return;
    let previous = performance.now();
    let frame = 0;
    const resetClock = () => { previous = performance.now(); };
    const advance = (now: number) => {
      if (!document.hidden) dispatch({ type: 'tick', elapsedMs: now - previous });
      previous = now;
      frame = requestAnimationFrame(advance);
    };
    document.addEventListener('visibilitychange', resetClock);
    frame = requestAnimationFrame(advance);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', resetClock); };
  }, [flow.phase]);
  if (flow.phase === 'complete') return null;
  const matches = matchingCountries(flow.countryQuery);
  const suggestions = flow.stage === 'country' && matches.length <= 5 ? matches : [];
  const editable = flow.phase === 'naming' && !flow.terminal;
  const countryHint = !flow.countryQuery.trim() ? 'Type a country.' : matches.length > 5 ? 'Keep typing to narrow the list.' : matches.length === 0 ? 'No matching country. Try another prefix.' : '↑ ↓ Choose · Enter Confirm';
  return <dialog ref={dialog} tabIndex={-1} className={`top100-qualification shared-results qualification-${flow.phase}`} aria-labelledby="qualification-title" onCancel={event => event.preventDefault()} onKeyDown={event => {
    event.stopPropagation();
    const navigation = ['Enter', 'NumpadEnter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(event.code) || (flow.stage === 'continue' && event.code === 'Backspace');
    if (navigation || event.repeat || !editable) event.preventDefault();
    dispatch({ type: 'keyDown', code: event.code, repeat: event.repeat, isComposing: event.nativeEvent.isComposing, shiftKey: event.shiftKey });
  }}>
    <Branding />
    <div className="qualification-burst" aria-hidden="true">{Array.from({ length: 20 }, (_, index) => <i key={index} style={{ '--burst-angle': `${index * 18}deg`, '--burst-delay': `${index * -0.02}s` } as CSSProperties} />)}</div>
    {flow.phase === 'celebration' ? <div className="qualification-victory" role="status">
      <p>YOU’RE IN THE</p><h1 id="qualification-title">HALL OF <span>FAME</span></h1>
      <div className="qualification-avatar"><ArcadeAvatar characterId={characterId} reaction={qualificationReaction} award={0} streak={0} paused={false} /></div>
      <strong className="qualification-score">{receipt.score.toLocaleString('en-US')}</strong>
      <h2>SPREADSHEET ROYALTY.</h2>
    </div> : <div className="qualification-identity">
      <p>YOU’RE IN THE</p><h1 id="qualification-title">HALL OF <span>FAME</span></h1>
      <p className="qualification-congratulations">Congratulations! You’re among the top 100 EXCELRELOADED players globally. Leave your initials and country for the ranking board.</p>
      {flow.terminal ? <><p role="alert">{flow.message}</p><p>Enter · Return to results · Esc</p></> : <div className="naming-form" aria-busy={flow.phase === 'saving'}>
        <label className={`initials-field${flow.stage === 'initials' ? ' naming-active' : ''}`}>INITIALS
          <div className="initials-entry">
            <input ref={initialsInput} value={flow.initials} onChange={event => dispatch({ type: 'initials', value: event.target.value, composing: (event.nativeEvent as InputEvent).isComposing })} onCompositionEnd={event => dispatch({ type: 'initials', value: event.currentTarget.value })} maxLength={3} autoComplete="off" spellCheck={false} readOnly={!editable || flow.stage !== 'initials'} tabIndex={flow.stage === 'initials' ? 0 : -1} aria-label="Three initials" />
            <span className="initials-cells" aria-hidden="true">{[0, 1, 2].map(index => <span key={index} data-filled={Boolean(flow.initials[index])}>{flow.initials[index] ?? ' '}</span>)}</span>
          </div>
        </label>
        <div className={`country-field${flow.stage === 'country' ? ' naming-active' : ''}`}>
          <label htmlFor="qualification-country">COUNTRY</label>
          <input id="qualification-country" ref={countryInput} role="combobox" aria-autocomplete="list" aria-expanded={suggestions.length > 0} aria-controls="qualification-countries" aria-activedescendant={suggestions[flow.suggestionIndex] ? `country-${suggestions[flow.suggestionIndex].code}` : undefined} aria-describedby="country-hint"
            value={flow.country && flow.stage !== 'country' ? countries.of(flow.country) : flow.countryQuery} onChange={event => dispatch({ type: 'country', value: event.target.value, composing: (event.nativeEvent as InputEvent).isComposing })} onCompositionEnd={event => dispatch({ type: 'country', value: event.currentTarget.value })} maxLength={80} autoComplete="off" spellCheck={false} readOnly={!editable || flow.stage !== 'country'} tabIndex={flow.stage === 'country' ? 0 : -1} />
          <p id="country-hint">{flow.country && flow.stage !== 'country' ? countries.of(flow.country) : countryHint}</p>
          <ul id="qualification-countries" role="listbox" aria-label="Countries" hidden={suggestions.length === 0}>{suggestions.map((choice, index) => <li role="option" id={`country-${choice.code}`} key={choice.code} aria-selected={index === flow.suggestionIndex}>{choice.name}</li>)}</ul>
        </div>
        <button type="button" ref={continueButton} disabled={!editable || flow.stage !== 'continue'}>{flow.phase === 'saving' ? 'ADDING YOUR NAME…' : 'CONTINUE'} <kbd>Enter</kbd></button>
        {flow.message && <p className="naming-error" role="alert">{flow.message}</p>}
      </div>}
      <p className="naming-keyboard-hint">{flow.phase === 'saving' ? 'Publishing…' : flow.terminal ? 'Esc · Return to results' : '← → Edit fields · Esc Skip'}</p>
    </div>}
  </dialog>;
}

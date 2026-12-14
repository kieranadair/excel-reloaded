import type { RoundState } from '../game/types';
import { challengeHeadlines } from '../presentation/challenge-headlines';
import { InputHints } from './InputHints';

export function CommandPanel({ state, className = '', miss }: { state: RoundState; className?: string; miss?: number }) {
  const completed = state.phase === 'success';
  return <section className={`command-panel ${className}`} aria-label="Current prompt" data-prompt-id={state.prompt.id} data-input-kind={state.prompt.kind} data-family={state.prompt.family} data-variant-id={state.prompt.variantId}>
    <div className="command-content">
      <p className="challenge-headline">{challengeHeadlines[state.prompt.id] ?? state.prompt.title}</p>
      <h2>{state.prompt.title}</h2>
      <div className="command-inputs">
      <InputHints prompt={state.prompt} acceptedKeys={state.acceptedKeys} heldCodes={state.heldCodes} blockedCodes={state.blockedCodes} completed={completed} />
      {miss !== undefined && <span key={miss} className="battle-input-miss" role="status" aria-label="Incorrect key">✕</span>}
      </div>
      <p className="input-instruction">{completed ? 'Complete!' : state.prompt.instruction}</p>
      <div className="prompt-deadline" role="progressbar" aria-label="Prompt time remaining" aria-valuemin={0} aria-valuemax={state.prompt.deadlineMs / 1000} aria-valuenow={Math.ceil(state.promptRemainingMs / 1000)}>
        <div style={{ transform: `scaleX(${Math.max(0, Math.min(1, state.promptRemainingMs / state.prompt.deadlineMs))})` }} />
      </div>
      <div className="deadline-label"><span>EXECUTION WINDOW</span><span>{(state.promptRemainingMs / 1000).toFixed(1)}s</span></div>
    </div>
  </section>;
}

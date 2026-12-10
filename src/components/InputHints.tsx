import { Fragment } from 'react';
import { canonicalKey, keyLabel } from '../game/key-labels';
import type { GamePrompt, PromptInput } from '../game/types';

function Separator({ chord }: { chord: boolean }) {
  return <span className={`key-join ${chord ? 'chord-join' : 'sequence-join'}`} aria-label={chord ? 'together' : 'then'}>{chord ? '+' : '→'}</span>;
}

export function InputHints({ prompt, acceptedKeys, heldCodes, blockedCodes, completed }: {
  prompt: GamePrompt;
  acceptedKeys: string[];
  heldCodes: string[];
  blockedCodes: string[];
  completed: boolean;
}) {
  const groups: { start: number; inputs: PromptInput[] }[] = [];
  for (const [index, input] of prompt.keys.entries()) {
    const previous = groups.at(-1);
    if (input.character && previous?.inputs[0].character) previous.inputs.push(input);
    else groups.push({ start: index, inputs: [input] });
  }
  const isHeld = (code: string) => heldCodes.some(held => !blockedCodes.includes(held) && canonicalKey(held) === code);
  const isAccepted = (index: number) => completed || (prompt.kind === 'chord'
    ? isHeld(prompt.keys[index].code)
    : index < acceptedKeys.length);

  return <>
    <div className="input-legend"><span><b className="chord-legend">+</b> TOGETHER</span><span><b className="sequence-legend">→</b> THEN</span></div>
    <div className={`key-hints${prompt.kind === 'formula' ? ' formula-hints' : ''}`} aria-label="Required keys">
      {groups.map(({ start, inputs }, groupIndex) => {
        const input = inputs[0];
        const current = prompt.kind !== 'chord' && start <= acceptedKeys.length && acceptedKeys.length < start + inputs.length;
        const automatic = prompt.automaticInput?.afterStep === start + inputs.length ? prompt.automaticInput : undefined;
        return <div className="key-group" key={start}>
          {groupIndex > 0 && <Separator chord={prompt.kind === 'chord'} />}
          {input.character ? <span className="typed-entry"><kbd className="typed-word" aria-label={`Type ${inputs.map(key => key.character).join('')}`}>
            <span className="typed-letters">{inputs.map((key, offset) => <span key={offset} data-character={key.character} className={isAccepted(start + offset) ? 'letter-accepted' : ''} aria-current={current && start + offset === acceptedKeys.length ? 'step' : undefined}>{key.label}</span>)}</span>
          </kbd>
            {automatic && <span className={`automatic-input${completed || acceptedKeys.length >= automatic.afterStep ? ' automatic-filled' : ''}`} aria-label={`Automatically filled arguments: ${automatic.text}`}>{automatic.text}</span>}
          </span> : <span className={`physical-step${isAccepted(start) ? ' step-accepted' : ''}`} aria-current={current ? 'step' : undefined} data-code={input.code} data-chord={input.chord?.join('+')}>
            {(input.chord ? input.chord.map(keyLabel) : [input.label]).map((label, index) => <Fragment key={index}>
              {index > 0 && <Separator chord />}
              <kbd data-code={input.chord?.[index] ?? input.code} className={isAccepted(start) || (current && input.chord && isHeld(input.chord[index])) ? 'key-accepted' : ''} aria-current={current ? 'step' : undefined}>{label}</kbd>
            </Fragment>)}
          </span>}
        </div>;
      })}
    </div>
  </>;
}

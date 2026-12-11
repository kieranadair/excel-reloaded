import type { RoundState } from '../game/types';
import './pivot-presentation.css';

export function PivotPresentation({ state, completed }: { state: RoundState; completed: boolean }) {
  const pivot = state.prompt.pivot;
  if (!pivot) return null;
  if (completed) return (
    <section className="pivot-assisted-fields" aria-label="Automatic game-assisted PivotTable field setup">
      <strong>GAME-ASSISTED FIELD SETUP</strong>
      <div>{pivot.fields.map(field => <span className="pivot-field-placement" key={field.name}>
        <span>{field.name}</span><b aria-hidden="true">→</b><span>{field.area === 'Values' ? 'Σ Values' : field.area}</span>
      </span>)}</div>
    </section>
  );
  if (state.acceptedKeys.length < pivot.dialogAfterStep || state.acceptedKeys.length >= pivot.confirmationStep) return null;
  return (
    <section className="sheet-dialog pivot-create-dialog" role="dialog" aria-label="Create PivotTable">
      <h3>PivotTable from table or range</h3>
      <p>Select a table or range</p>
      <div className="pivot-source-range"><span>Table/Range:</span><strong>{pivot.sourceRange}</strong></div>
      <p>Choose where the PivotTable will be placed</p>
      <div className="pivot-destination" role="radiogroup" aria-label="PivotTable location">
        <div role="radio" aria-checked="true"><span aria-hidden="true">◉</span> {pivot.destination}</div>
        <div role="radio" aria-checked="false"><span aria-hidden="true">○</span> Existing Worksheet</div>
      </div>
      <div className="dialog-confirm">Enter to create</div>
    </section>
  );
}

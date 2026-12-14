import type { RoundState } from '../game/types';
import { PivotPresentation } from './PivotPresentation';

type RibbonNumberFormat = 'currency' | 'percentage' | 'number' | 'accounting';
const ribbonFormats: Partial<Record<string, { id: RibbonNumberFormat; label: string }>> = {
  'currency-format': { id: 'currency', label: 'Currency' },
  'percentage-format': { id: 'percentage', label: 'Percentage' },
  'number-format': { id: 'number', label: 'Number' },
  'accounting-format': { id: 'accounting', label: 'Accounting' },
};

export function WorkbookRibbon({ state, completed }: { state: RoundState; completed: boolean }) {
  const currentFormat = ribbonFormats[state.prompt.id];
  const milestone = state.prompt.milestones?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const menu = state.prompt.ribbon?.menu;
  const showMenu = menu && state.acceptedKeys.length >= menu.afterStep && state.acceptedKeys.length < menu.untilStep;


  return (
    <div className={`workbook-ribbon${completed ? ' ribbon-applied' : ''}`} role="region" aria-label="Excel ribbon illustration" data-active-format={currentFormat?.id}>
      <div className="ribbon-tabs"><span>File</span><strong>Home</strong><span>Insert</span><span>Formulas</span><span className="ribbon-caption">WORKBOOK VIEW</span></div>
      {state.prompt.ribbon && <div className="ribbon-keytips" aria-live="polite">{milestone?.label ?? state.prompt.ribbon.initialLabel}</div>}
      {showMenu && <div className="ribbon-menu" role="listbox" aria-label={menu.label}>{menu.options.map((option, index) => <span role="option" aria-selected={index === menu.selectedIndex} key={option}>{option}</span>)}</div>}
      <div className="ribbon-groups" aria-hidden="true">
        {state.prompt.ribbon && <div className="ribbon-group"><div className="ribbon-tools">{state.prompt.ribbon.tools.map(tool => <span key={tool.label} className={`ribbon-tool${state.acceptedKeys.length >= tool.afterStep ? ' ribbon-target' : ''}`}>{tool.label}</span>)}</div><span className="ribbon-group-label">Cells</span></div>}
        <div className="ribbon-group ribbon-font"><div className="ribbon-tools"><span className="ribbon-font-name">Aptos <span>⌄</span></span><span className="ribbon-font-size">11</span><span className="ribbon-tool ribbon-bold">B</span><span className="ribbon-tool ribbon-italic">I</span><span className="ribbon-tool ribbon-underline">U</span></div><span className="ribbon-group-label">Font</span></div>
        <div className="ribbon-group ribbon-number"><div className="ribbon-tools"><span className="ribbon-format-name">{completed && currentFormat ? currentFormat.label : 'General'} <span>⌄</span></span>{[{ id: 'currency', label: '$' }, { id: 'percentage', label: '%' }, { id: 'number', label: '0.00' }].map(format => <span className={`ribbon-tool${currentFormat?.id === format.id ? ' ribbon-target' : ''}`} key={format.id}>{format.label}</span>)}</div><span className="ribbon-group-label">Number</span></div>
      </div>
    </div>
  );
}

function PromptDialog({ state }: { state: RoundState }) {
  const dialog = state.prompt.dialog;
  if (!dialog || state.acceptedKeys.length < dialog.afterStep || state.acceptedKeys.length >= dialog.untilStep) return null;
  const selected = state.acceptedKeys.length >= dialog.selectionAfterStep ? dialog.selectedOption : dialog.initialOption;
  return (
    <section className="sheet-dialog" role="dialog" aria-label={dialog.title}>
      <h3>{dialog.title}</h3>
      <div className="dialog-options" role="radiogroup" aria-label={dialog.optionsLabel ?? 'Paste attribute'}>
        {dialog.options.map(option => <div role="radio" aria-checked={option === selected} className={option === selected ? 'dialog-option-selected' : ''} key={option}><span aria-hidden="true">{option === selected ? '◉' : '○'}</span>{option}</div>)}
      </div>
      <p>Use the displayed option key, then press Enter.</p>
      <div className="dialog-confirm">Enter to confirm</div>
    </section>
  );
}

export function ScriptedSheet({ state, completed, showPoints = true }: { state: RoundState; completed: boolean; showPoints?: boolean }) {
  const { sheet, dialog, pivot } = state.prompt;
  const dialogOpen = (dialog && state.acceptedKeys.length >= dialog.afterStep && state.acceptedKeys.length < dialog.untilStep)
    || (pivot && !completed && state.acceptedKeys.length >= pivot.dialogAfterStep && state.acceptedKeys.length < pivot.confirmationStep);
  const frame = sheet.frames?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const appearance = { ...(completed ? sheet.appearance?.after : sheet.appearance?.before), ...frame?.appearance };
  const selection = frame?.selection ?? sheet.selection;
  const rows = completed ? sheet.afterRows ?? sheet.rows : frame?.rows ?? sheet.rows;
  const columnCount = Math.max(1, ...rows.map(row => 1 + (row.extraCells?.length ?? 0)));
  const selectedColumns = appearance.selectionMode === 'rows'
    ? Array.from({ length: columnCount }, (_, index) => index)
    : appearance.selectedColumns ?? [0];
  const columnHeadings = (completed ? sheet.afterColumnHeadings ?? sheet.columnHeadings : sheet.columnHeadings) ?? Array.from({ length: columnCount }, (_, index) => `${String.fromCharCode(66 + index)} / ${index === 0 ? 'FY25' : `FY${25 + index}`}`);
  const firstSelectedRow = Math.min(...selection) + 2;
  const lastSelectedRow = Math.max(...selection) + 2;
  const firstSelectedColumn = String.fromCharCode(66 + Math.min(...selectedColumns));
  const lastSelectedColumn = String.fromCharCode(66 + Math.max(...selectedColumns));
  const inferredAddress = sheet.columnWidth || appearance.selectionMode === 'columns'
    ? `${firstSelectedColumn}:${lastSelectedColumn}`
    : appearance.selectionMode === 'rows'
      ? `${firstSelectedRow}:${lastSelectedRow}`
      : firstSelectedRow === lastSelectedRow && firstSelectedColumn === lastSelectedColumn
        ? `${firstSelectedColumn}${firstSelectedRow}`
        : `${firstSelectedColumn}${firstSelectedRow}:${lastSelectedColumn}${lastSelectedRow}`;
  const selectedAddress = appearance.rangeAddress ?? inferredAddress;
  const tabs = (completed ? sheet.afterTabs ?? sheet.tabs : sheet.tabs) ?? ['FORECAST'];
  const activeTab = appearance.activeTab ?? tabs[0];
  const traceRows = appearance.traceRows ?? [];
  const selectedRow = selection[0] ?? 0;
  const traceRowY = (row: number) => ((row + 1.5) / (rows.length + 1)) * 100;
  const traceMarkerId = `trace-arrow-${state.prompt.id}`;

  return (
    <section className="sheet-panel" aria-label="Spreadsheet illustration">
      <div className="sheet-heading"><span>{sheet.heading}</span></div>
      <WorkbookRibbon state={state} completed={completed} />
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{appearance.editing && <span className="sheet-edit-mode">EDIT · </span>}{frame?.formula ?? sheet.formula}</strong></div>
      <div className={`sheet-table-wrap${appearance.grouped ? ' sheet-grouped' : ''}${dialogOpen ? ' dialog-open' : ''}`}>
        <PivotPresentation state={state} completed={completed} />
        <PromptDialog state={state} />
        {appearance.grouped && <div className="sheet-group-marker" style={{ top: `${((Math.min(...selection) + 1) / (rows.length + 1)) * 100}%`, height: `${((Math.max(...selection) - Math.min(...selection) + 1) / (rows.length + 1)) * 100}%` }} aria-label="Detail rows grouped"><span>−</span></div>}
        <table className={`${appearance.gridlines === false ? ' sheet-no-gridlines' : ''}${appearance.frozen ? ' sheet-frozen' : ''}`} data-column-fitted={sheet.columnWidth ? completed : undefined}>
          {sheet.columnWidth ? <colgroup><col style={{ width: `${100 - (completed ? sheet.columnWidth.after : sheet.columnWidth.before)}%` }} /><col style={{ width: `${completed ? sheet.columnWidth.after : sheet.columnWidth.before}%` }} /></colgroup> : <colgroup>
            <col style={{ width: columnCount >= 3 ? '34%' : columnCount === 2 ? '42%' : '54%' }} />
            {Array.from({ length: columnCount }, (_, column) => <col key={column} />)}
          </colgroup>}
          <thead><tr><th scope="col">{(completed ? sheet.afterRowHeading ?? sheet.rowHeading : sheet.rowHeading) ?? 'A / METRIC'}{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>{columnHeadings.map((heading, column) => <th scope="col" key={column} className={sheet.columnWidth || (appearance.selectionMode === 'columns' && selectedColumns.includes(column)) ? 'selected-column' : ''}>{heading}{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, index) => {
              if (appearance.hiddenRows?.includes(index)) return null;
              const rowSelected = appearance.selectionMode === 'columns' || selection.includes(index);
              const cells = [{ before: row.before, after: row.after }, ...(row.extraCells ?? [])];
              return (
                <tr key={`${state.prompt.id}-${index}`}>
                  <th scope="row" className={rowSelected && appearance.selectionMode === 'rows' ? 'selected-row-label' : ''}>{row.label}</th>
                  {cells.map((cell, column) => {
                    const selected = appearance.selectedCells
                      ? appearance.selectedCells.some(cell => cell.row === index && cell.column === column)
                      : rowSelected && selectedColumns.includes(column);
                    const changed = completed && selected;
                    const outline = appearance.outline && selected;
                    const className = [
                      selected ? 'selected-cell' : '', changed ? 'changed-cell' : '',
                      appearance.referenceCells?.some(cell => cell.row === index && cell.column === column) ? 'reference-cell' : '',
                      appearance.bold && selected ? 'sheet-bold' : '',
                      outline && index === Math.min(...selection) ? 'outline-top' : '',
                      outline && index === Math.max(...selection) ? 'outline-bottom' : '',
                      outline && column === Math.min(...selectedColumns) ? 'outline-left' : '',
                      outline && column === Math.max(...selectedColumns) ? 'outline-right' : '',
                    ].filter(Boolean).join(' ');
                    return <td key={column} className={className}><span>{completed ? cell.after : cell.before}</span>{changed && <span className="cell-spark" aria-hidden="true">✦</span>}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        {appearance.trace && traceRows.length > 0 && <svg className="sheet-traces" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={appearance.trace === 'precedents' ? 'Input cells point to the selected formula' : 'Selected value points to dependent formulas'}>
          <defs><marker id={traceMarkerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" /></marker></defs>
          {traceRows.map(row => {
            const fromY = traceRowY(appearance.trace === 'precedents' ? row : selectedRow);
            const toY = traceRowY(appearance.trace === 'precedents' ? selectedRow : row);
            return <path key={row} d={`M65 ${fromY} C51 ${fromY}, 51 ${toY}, 78 ${toY}`} markerEnd={`url(#${traceMarkerId})`} />;
          })}
        </svg>}
      </div>
      {(appearance.frozen || (appearance.trace && traceRows.length > 0)) && <div className="sheet-state-cue">{appearance.frozen ? 'FROZEN · HEADER ROW + METRIC COLUMN' : appearance.trace === 'precedents' ? 'PRECEDENTS · INPUTS → FORMULA' : 'DEPENDENTS · VALUE → FORMULAS'}</div>}
      {completed && <div className="sheet-change" aria-live="polite">
        <span className="sheet-change-label">APPLIED</span>
        {showPoints && <strong>+{state.lastAward.toLocaleString('en-US')} points</strong>}
        <span>{sheet.successMessage ?? (sheet.columnWidth ? 'Column widened · values revealed.' : 'Action applied · take in the change.')}</span>
      </div>}
      <div className="sheet-tabs">{tabs.map(tab => <span key={tab} className={tab === activeTab ? 'sheet-tab-active' : 'sheet-tab'} aria-current={tab === activeTab ? 'page' : undefined}>▦ {tab}</span>)}<span aria-hidden="true">+</span></div>
    </section>
  );
}


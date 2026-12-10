const keyLabels: Record<string, string> = {
  Control: 'Ctrl', Shift: 'Shift', Alt: 'Alt', Space: 'Space', Equal: '=', Minus: '−',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', PageUp: 'Page Up', PageDown: 'Page Down',
};


export function keyLabel(code: string): string {
  return keyLabels[code] ?? code.replace(/^Key|^Digit/, '');
}
